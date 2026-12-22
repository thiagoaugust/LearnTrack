/* Exam format v2: validation, legacy conversion, normalization, quality lint. */
(function () {
    const { isObj, isLoc } = App.util;
    const RESERVED_MODES = ['all', 'review', 'mistakes', 'flagged', 'unseen', 'topic', 'difficulty'];
    const SELECTIONS = ['random', 'balanced', 'weighted'];
    const textOf = d => d.text !== undefined ? d.text : d.question;

    function newReport() {
        const r = { errors: [], warnings: [] };
        r.error = (path, message) => r.errors.push({ path, message });
        r.warn = (path, message) => r.warnings.push({ path, message });
        r.ok = () => r.errors.length === 0;
        r.format = () => r.errors.map(e => '  ✗ ' + e.path + ': ' + e.message).concat(r.warnings.map(w => '  ! ' + w.path + ': ' + w.message)).join('\n');
        return r;
    }

    function stripLetter(s) { return String(s).replace(/^\s*[A-Fa-f][)\.]\s+/, ''); }

    // Legacy shape: { config: {...}, questions: [{id, topic, question, options:["A) ..."], answer:[i], explanation}] }
    function fromLegacy(data, fileId) {
        const c = data.config || {};
        const modes = [];
        const n = (data.questions || []).length;
        if (c.mockStandardCount) modes.push({ id: 'standard', name: 'Simulado padrão', selection: 'balanced', count: Math.min(c.mockStandardCount, n) });
        if (c.mockOfficialCount) {
            modes.push({
                id: 'official', name: 'Simulação do exame oficial', selection: 'weighted', exam: true,
                count: Math.min(c.mockOfficialCount, n), timeSec: c.mockOfficialTimeSec, passThreshold: c.passThresholdMockOfficial,
                groups: (c.macroGroups || []).map(g => ({ topics: g.topics, weight: g.weight }))
            });
        }
        return {
            format: 2, id: fileId || String(c.examCode || 'exam').toLowerCase(), code: c.examCode,
            title: c.examTitle || c.examCode, description: c.subtitle, version: c.version,
            settings: { passThreshold: c.passThresholdDefault, timePerQuestionSec: c.timePerQuestionSec },
            modes,
            questions: (data.questions || []).map(q => {
                const out = { id: q.id, topic: q.topic, text: q.question, options: (q.options || []).map(stripLetter), answer: q.answer, explanation: q.explanation };
                if (q.shuffle === false) out.shuffle = false;
                const a = Array.isArray(q.answer) ? q.answer : [q.answer];
                out.type = a.length > 1 ? 'multiple' : 'single';
                return out;
            })
        };
    }

    // Warns about images that will not be shown (unsafe source) or that make the file very large.
    function eachString(v, fn, path) {
        if (typeof v === 'string') fn(v, path);
        else if (Array.isArray(v)) v.forEach((x, i) => eachString(x, fn, path + '[' + i + ']'));
        else if (isObj(v)) Object.keys(v).forEach(k => eachString(v[k], fn, path + '.' + k));
    }
    function richCheck(q, label, rep) {
        const fields = { text: q.text !== undefined ? q.text : q.question, options: q.options, explanation: q.explanation, context: q.context, items: q.items, pairs: q.pairs, parts: q.parts };
        eachString(fields, (str, path) => {
            const re = /!\[[^\]\n]*\]\(([^)\s]+)/g;
            let m;
            while ((m = re.exec(str))) {
                if (!App.rich.SAFE_IMG.test(m[1])) rep.warn(label + '.' + path, 'origem de imagem não permitida. Use data:image/…;base64, https:// ou um caminho relativo para .png, .jpg, .webp, .gif ou .svg');
                else if (m[1].length > 400000) rep.warn(label + '.' + path, 'a imagem incorporada é grande (' + Math.round(m[1].length / 1024) + ' KB). Considere reduzi-la');
            }
        }, 'fields');
    }

    function checkScoring(sc, path, rep) {
        if (sc === undefined) return;
        if (!isObj(sc)) { rep.error(path, 'deve ser um objeto'); return; }
        if (sc.partialCredit !== undefined && typeof sc.partialCredit !== 'boolean') rep.error(path + '.partialCredit', 'deve ser true ou false');
        ['wrongPenalty', 'unansweredPenalty'].forEach(k => { if (sc[k] !== undefined && !(typeof sc[k] === 'number' && sc[k] >= 0 && sc[k] <= 1)) rep.error(path + '.' + k, 'deve ser um número entre 0 e 1 (fração dos pontos da questão)'); });
    }

    function validate(exam) {
        const rep = newReport();
        if (!isObj(exam)) { rep.error('exam', 'deve ser um objeto'); return rep; }
        if (exam.format !== App.FORMAT_VERSION) rep.error('format', 'deve ser ' + App.FORMAT_VERSION + ' (valor recebido: ' + JSON.stringify(exam.format) + ')');
        if (typeof exam.id !== 'string' || !/^[\w.\-]+$/.test(exam.id)) rep.error('id', 'deve ser um identificador curto (letras, algarismos, "-", "_", ".")');
        if (!isLoc(exam.title)) rep.error('title', 'campo obrigatório (texto ou objeto de traduções)');
        ['description'].forEach(k => { if (exam[k] !== undefined && !isLoc(exam[k])) rep.error(k, 'deve ser um texto não vazio ou um objeto de traduções'); });

        const s = exam.settings;
        if (s !== undefined) {
            if (!isObj(s)) rep.error('settings', 'deve ser um objeto');
            else {
                if (s.passThreshold !== undefined && !(s.passThreshold >= 0 && s.passThreshold <= 100)) rep.error('settings.passThreshold', 'deve estar entre 0 e 100');
                if (s.timePerQuestionSec !== undefined && !(s.timePerQuestionSec > 0)) rep.error('settings.timePerQuestionSec', 'deve ser um número positivo');
                checkScoring(s.scoring, 'settings.scoring', rep);
            }
        }

        const qs = exam.questions;
        if (!Array.isArray(qs) || !qs.length) { rep.error('questions', 'deve ser uma lista com pelo menos um item'); return rep; }

        const topicsSeen = new Set();
        const uids = new Set();
        const texts = new Map();
        qs.forEach((q, i) => {
            const p = 'questions[' + i + ']';
            if (!isObj(q)) { rep.error(p, 'deve ser um objeto'); return; }
            const label = p + (q.id !== undefined ? ' (id ' + q.id + ')' : '');
            if (q.id === undefined || q.id === '') rep.error(label, 'preencha "id"');
            const uid = q.uid !== undefined ? String(q.uid) : String(q.id);
            if (uids.has(uid)) rep.error(label, 'uid/id duplicado "' + uid + '"'); uids.add(uid);
            if (typeof q.topic !== 'string' || !q.topic.trim()) rep.error(label + '.topic', 'campo obrigatório'); else topicsSeen.add(q.topic);
            if (!isLoc(textOf(q))) rep.error(label + '.text', 'campo obrigatório (texto ou objeto de traduções)');
            if (q.explanation !== undefined && !isLoc(q.explanation)) rep.error(label + '.explanation', 'deve ser um texto não vazio ou um objeto de traduções');
            if (q.difficulty !== undefined && ![1, 2, 3].includes(q.difficulty)) rep.error(label + '.difficulty', 'deve ser 1, 2 ou 3');
            if (q.tags !== undefined && !(Array.isArray(q.tags) && q.tags.every(t => typeof t === 'string'))) rep.error(label + '.tags', 'deve ser uma lista de textos');
            if (q.estimatedSec !== undefined && !(q.estimatedSec > 0)) rep.error(label + '.estimatedSec', 'deve ser um número positivo');
            if (q.points !== undefined && !(typeof q.points === 'number' && q.points > 0)) rep.error(label + '.points', 'deve ser um número positivo');
            if (q.mandatory !== undefined && typeof q.mandatory !== 'boolean') rep.error(label + '.mandatory', 'deve ser true ou false');
            if (q.rev !== undefined && !(Number.isInteger(q.rev) && q.rev >= 1)) rep.error(label + '.rev', 'deve ser um inteiro positivo');
            if (q.retired !== undefined && typeof q.retired !== 'boolean') rep.error(label + '.retired', 'deve ser true ou false');
            const type = App.questionType(q);
            const h = App.types[type];
            if (!h) rep.error(label + '.type', 'tipo de questão desconhecido "' + type + '"');
            else if (h.validateDef) h.validateDef(q, label, rep);
            richCheck(q, label, rep);
            const key = App.rich.plain(App.loc(textOf(q))).trim().toLowerCase();
            if (key) { if (texts.has(key)) rep.warn(label, 'mesmo enunciado da questão ' + texts.get(key)); else texts.set(key, q.id); }
        });

        if (qs.every(q => isObj(q) && q.retired === true)) rep.error('questions', 'há apenas questões arquivadas. Mantenha pelo menos uma questão ativa');
        if (exam.changelog !== undefined) {
            if (!Array.isArray(exam.changelog)) rep.error('changelog', 'deve ser uma lista de objetos {version, date, notes}');
            else exam.changelog.forEach((c, i) => {
                const p = 'changelog[' + i + ']';
                if (!isObj(c) || typeof c.version !== 'string' || !c.version) { rep.error(p + '.version', 'campo obrigatório (texto)'); return; }
                if (c.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(c.date))) rep.error(p + '.date', 'use o formato AAAA-MM-DD, por exemplo 2026-03-31');
                const notes = Array.isArray(c.notes) ? c.notes : (c.notes === undefined ? [] : [c.notes]);
                notes.forEach((n, k) => { if (!isLoc(n)) rep.error(p + '.notes[' + k + ']', 'deve ser um texto não vazio ou um objeto de traduções'); });
            });
        }
        if (exam.topics !== undefined) {
            if (!isObj(exam.topics)) rep.error('topics', 'deve ser um objeto que associe cada tópico ao seu nome');
            else Object.keys(exam.topics).forEach(k => { if (!isLoc(exam.topics[k])) rep.error('topics.' + k, 'deve ser um texto não vazio ou um objeto de traduções'); });
        }

        if (exam.modes !== undefined) {
            if (!Array.isArray(exam.modes)) rep.error('modes', 'deve ser uma lista');
            else {
                const ids = new Set();
                exam.modes.forEach((m, i) => {
                    const p = 'modes[' + i + ']';
                    if (!isObj(m)) { rep.error(p, 'deve ser um objeto'); return; }
                    if (typeof m.id !== 'string' || !/^[\w\-]+$/.test(m.id)) rep.error(p + '.id', 'deve ser um identificador curto');
                    else if (RESERVED_MODES.includes(m.id)) rep.error(p + '.id', '"' + m.id + '" é reservado para um modo do simulador');
                    else if (ids.has(m.id)) rep.error(p + '.id', 'identificador de modo duplicado "' + m.id + '"'); else ids.add(m.id);
                    if (!isLoc(m.name)) rep.error(p + '.name', 'campo obrigatório (texto ou objeto de traduções)');
                    if (m.selection !== undefined && !SELECTIONS.includes(m.selection)) rep.error(p + '.selection', 'deve ser um destes valores: ' + SELECTIONS.join(', '));
                    if (m.count !== undefined && !(Number.isInteger(m.count) && m.count > 0)) rep.error(p + '.count', 'deve ser um inteiro positivo');
                    if (m.count > qs.length) rep.warn(p + '.count', 'é maior que o número de questões (' + qs.length + ')');
                    if (m.timeSec !== undefined && !(m.timeSec >= 0)) rep.error(p + '.timeSec', 'deve ser maior ou igual a zero');
                    if (m.passThreshold !== undefined && !(m.passThreshold >= 0 && m.passThreshold <= 100)) rep.error(p + '.passThreshold', 'deve estar entre 0 e 100');
                    checkScoring(m.scoring, p + '.scoring', rep);
                    if (m.pauses !== undefined && !(Number.isInteger(m.pauses) && m.pauses >= 0)) rep.error(p + '.pauses', 'deve ser um inteiro maior ou igual a zero');
                    if (m.strictTime !== undefined && typeof m.strictTime !== 'boolean') rep.error(p + '.strictTime', 'deve ser true ou false');
                    if (m.selection === 'weighted') {
                        if (!Array.isArray(m.groups) || !m.groups.length) rep.error(p + '.groups', 'a seleção ponderada exige "groups": [{topics, weight}]');
                        else {
                            let sum = 0;
                            m.groups.forEach((g, gi) => {
                                const gp = p + '.groups[' + gi + ']';
                                if (!isObj(g) || !Array.isArray(g.topics) || !g.topics.length) { rep.error(gp + '.topics', 'deve ser uma lista de tópicos com pelo menos um item'); return; }
                                g.topics.forEach(t => { if (!topicsSeen.has(t)) rep.error(gp + '.topics', 'tópico desconhecido "' + t + '"'); });
                                if (!(Number.isInteger(g.weight) && g.weight > 0)) rep.error(gp + '.weight', 'deve ser um inteiro positivo'); else sum += g.weight;
                            });
                            if (m.count && sum !== m.count) rep.warn(p + '.groups', 'a soma dos pesos é ' + sum + ' e o total definido é ' + m.count);
                        }
                    }
                });
            }
        }
        return rep;
    }

    // Fills defaults and derived fields. Input must already be valid.
    function normalize(raw, fileId) {
        const exam = App.util.clone(raw);
        exam.id = exam.id || fileId;
        exam.settings = Object.assign({ passThreshold: 70, timePerQuestionSec: 90, shuffleOptions: true }, exam.settings || {});
        Object.keys(exam.settings).forEach(k => { if (exam.settings[k] === undefined) delete exam.settings[k]; });
        exam.settings = Object.assign({ passThreshold: 70, timePerQuestionSec: 90, shuffleOptions: true }, exam.settings);
        exam.questions.forEach(q => {
            if (q.text === undefined) q.text = q.question;
            delete q.question;
            q.uid = q.uid !== undefined ? String(q.uid) : String(q.id);
            q.type = App.questionType(q);
        });
        exam.retiredQuestions = exam.questions.filter(q => q.retired);
        exam.questions = exam.questions.filter(q => !q.retired);
        exam.topicList = [];
        exam.questions.forEach(q => { if (!exam.topicList.includes(q.topic)) exam.topicList.push(q.topic); });
        exam.hasDifficulty = exam.questions.some(q => q.difficulty);
        if (!Array.isArray(exam.modes) || !exam.modes.length) {
            exam.modes = [{ id: 'standard', name: 'Simulado padrão', selection: 'balanced', count: Math.min(20, exam.questions.length) }];
        }
        exam.modes.forEach(m => { m.selection = m.selection || 'random'; });
        return exam;
    }

    // Accepts v2 or legacy data. Returns {exam, report}; exam is null when invalid.
    function prepare(data, fileId) {
        let raw = data;
        if (isObj(data) && data.format === undefined && (data.config || data.questions)) raw = fromLegacy(data, fileId);
        if (isObj(raw) && raw.id === undefined && fileId) raw = Object.assign({}, raw, { id: fileId });
        const report = validate(raw);
        return { exam: report.ok() ? normalize(raw, fileId) : null, report };
    }

    // Content-quality hints for single-answer questions (used by the validator CLI).
    function lint(exam) {
        const out = [];
        const singles = exam.questions.filter(q => App.questionType(q) === 'single' && Array.isArray(q.options));
        if (singles.length >= 10) {
            const pos = [0, 0, 0, 0, 0, 0];
            let longest = 0;
            singles.forEach(q => {
                const a = Array.isArray(q.answer) ? q.answer[0] : q.answer;
                pos[a]++;
                const lens = q.options.map(o => App.loc(o).length);
                if (lens[a] === Math.max(...lens) && lens.filter(l => l === lens[a]).length === 1) longest++;
            });
            const n = singles.length;
            const worst = Math.max(...pos);
            if (worst / n > 0.4) out.push('correct answer is always in position ' + 'ABCDEF'[pos.indexOf(worst)] + ' (' + Math.round(100 * worst / n) + '%) — fine if options are shuffled at runtime');
            if (longest / n > 0.45) out.push('the correct answer is the single longest option in ' + Math.round(100 * longest / n) + '% of single-answer questions');
        }
        return out;
    }

    App.schema = { validate, fromLegacy, normalize, prepare, lint, newReport };
})();

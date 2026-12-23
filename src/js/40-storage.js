/* Versioned local storage: preferences, in-progress sessions, attempt history, per-question stats.
   Everything lives under one key ("examsim:v2") so it can be exported/imported as a single file. */
App.memoryBackend = function () {
    const m = {};
    return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
};

App.defaultBackend = function () {
    try {
        const ls = window.localStorage;
        const k = '__examsim_probe__';
        ls.setItem(k, '1'); ls.removeItem(k);
        return ls;
    } catch (e) { return App.memoryBackend(); }
};

App.createStorage = function (backend, opts) {
    opts = opts || {};
    const KEY = opts.key || 'examsim:v2';
    const MAX_ATTEMPTS = 500, MAX_SESSIONS = 10;
    let db = null;

    const empty = () => ({ v: 2, prefs: {}, exams: {} });

    function migrate(data) {
        if (!data || typeof data !== 'object') return empty();
        // Future versions: add `if (data.v < 3) {...}` steps here.
        if (!data.prefs) data.prefs = {};
        if (!data.exams) data.exams = {};
        data.v = 2;
        return data;
    }

    function load() {
        let raw = null;
        try { raw = backend.getItem(KEY); } catch (e) { raw = null; }
        try { db = migrate(raw ? JSON.parse(raw) : null); } catch (e) { db = empty(); }
        return db;
    }
    function ensure() { return db || load(); }

    function save() {
        try { backend.setItem(KEY, JSON.stringify(ensure())); return true; }
        catch (e) { App.events.emit('storageError', e); return false; }
    }

    function bucket(examId) {
        const d = ensure();
        if (!d.exams[examId]) d.exams[examId] = { attempts: [], sessions: {}, qstats: {} };
        return d.exams[examId];
    }

    const api = {
        key: KEY,
        reload: load,
        raw: () => ensure(),

        // ---- preferences (falls back to the keys used by earlier versions) ----
        getPref(k) {
            const v = ensure().prefs[k];
            if (v !== undefined) return v;
            try { const old = backend.getItem('exam_' + k); return old === null ? undefined : old; } catch (e) { return undefined; }
        },
        setPref(k, v) { ensure().prefs[k] = v; const r = save(); if (backend && backend.flush) backend.flush(); return r; },

        // ---- study plan completion ----
        getStudyProgress() { return Object.assign({}, ensure().studyProgress); },
        setStudyTopicDone(id, done) {
            const data = ensure();
            const previous = data.studyProgress;
            const current = previous && previous[id];
            const updatedAt = Math.max(Date.now(), (current ? current.updatedAt : 0) + 1);
            data.studyProgress = Object.assign({}, previous, { [id]: { done, updatedAt } });
            if (!save()) { data.studyProgress = previous; return false; }
            if (backend.flush) backend.flush();
            return true;
        },

        // ---- user-created courses and books ----
        listStudyItems() { return App.util.clone(ensure().studyItems || []); },
        getStudyItem(id) { return api.listStudyItems().find(item => item.id === id) || null; },
        saveStudyItem(item) {
            const data = ensure();
            const previous = data.studyItems;
            const items = previous || [];
            const index = items.findIndex(entry => entry.id === item.id);
            const existing = items[index];
            if (existing && existing.kind !== item.kind) return false;
            const updatedAt = Math.max(Date.now(), existing ? existing.updatedAt + 1 : 0);
            const next = App.studyItems.normalize({ ...item, updatedAt });
            if (!next) return false;
            data.studyItems = items.slice();
            if (index === -1) data.studyItems.push(next);
            else data.studyItems[index] = next;
            if (!save()) { data.studyItems = previous; return false; }
            if (backend.flush) backend.flush();
            return true;
        },

        // ---- sessions in progress ----
        saveSession(examId, session) {
            const b = bucket(examId);
            session.updatedAt = Date.now();
            b.sessions[session.id] = session;
            const ids = Object.keys(b.sessions).sort((x, y) => b.sessions[y].updatedAt - b.sessions[x].updatedAt);
            ids.slice(MAX_SESSIONS).forEach(id => delete b.sessions[id]);
            return save();
        },
        getSession(examId, id) { return bucket(examId).sessions[id] || null; },
        listSessions(examId) {
            const s = bucket(examId).sessions;
            return Object.keys(s).map(k => s[k]).sort((a, b) => b.updatedAt - a.updatedAt);
        },
        deleteSession(examId, id) { delete bucket(examId).sessions[id]; return save(); },

        // ---- attempts ----
        addAttempt(examId, attempt) {
            const b = bucket(examId);
            b.attempts.push(attempt);
            if (b.attempts.length > MAX_ATTEMPTS) b.attempts.splice(0, b.attempts.length - MAX_ATTEMPTS);
            return save();
        },
        listAttempts(examId) { return bucket(examId).attempts.slice(); },
        listStudyAttempts(studyItemId, examId) {
            return (ensure().exams[examId]?.attempts || [])
                .filter(attempt => attempt.studyItemId === studyItemId)
                .sort((a, b) => b.ts - a.ts);
        },
        latestCompletedTest() {
            let latest = null;
            for (const [examId, exam] of Object.entries(ensure().exams)) {
                for (const attempt of exam.attempts) {
                    if (!attempt || !Number.isFinite(attempt.ts) || Math.abs(attempt.ts) > 8640000000000000 || !Number.isFinite(attempt.pct) ||
                        attempt.preview || (!attempt.title && examId.startsWith('preview-'))) continue;
                    if (!latest || attempt.ts >= latest.attempt.ts) latest = { examId, attempt };
                }
            }
            return latest;
        },

        // ---- per-question stats / flags / notes ----
        getQStat(examId, uid) { return bucket(examId).qstats[uid] || null; },
        allQStats(examId) { return bucket(examId).qstats; },
        patchQStat(examId, uid, fn) {
            const b = bucket(examId);
            const cur = b.qstats[uid] || { seen: 0, correct: 0, wrong: 0, box: 0, due: 0, last: 0, lastOk: null, time: 0, flag: false, note: '' };
            const next = fn(cur) || cur;
            b.qstats[uid] = next;
            return save();
        },

        // ---- wrong-question reports and small per-exam metadata (seen version…) ----
        addReport(examId, report) {
            const b = bucket(examId);
            b.reports = b.reports || [];
            b.reports.push(Object.assign({ id: App.util.uid(), ts: Date.now() }, report));
            return save();
        },
        listReports(examId) { return (bucket(examId).reports || []).slice(); },
        removeReport(examId, id) { const b = bucket(examId); b.reports = (b.reports || []).filter(r => r.id !== id); return save(); },
        getMeta(examId, k) { return (bucket(examId).meta || {})[k]; },
        setMeta(examId, k, v) { const b = bucket(examId); b.meta = b.meta || {}; b.meta[k] = v; return save(); },

        // ---- maintenance ----
        clearExam(examId) { delete ensure().exams[examId]; return save(); },
        examIds() { return Object.keys(ensure().exams); },

        exportData(examIds) {
            const d = ensure();
            const out = { app: 'examsim', v: 2, exportedAt: new Date().toISOString(), prefs: d.prefs, exams: {} };
            (examIds || Object.keys(d.exams)).forEach(id => { if (d.exams[id]) out.exams[id] = d.exams[id]; });
            if (!examIds && d.studyProgress) out.studyProgress = d.studyProgress;
            if (!examIds && d.studyItems) out.studyItems = api.listStudyItems();
            return out;
        },

        // Merges an exported file into the current data. Returns {attempts, qstats} counts or throws.
        importData(obj) {
            if (!obj || obj.app !== 'examsim' || typeof obj.exams !== 'object') throw new Error('not an ExamSim export file');
            if (obj.v > 2) throw new Error('export was made by a newer version (v' + obj.v + ')');
            let attempts = 0, qstats = 0;
            Object.keys(obj.exams).forEach(id => {
                const src = obj.exams[id] || {};
                const b = bucket(id);
                const known = new Set(b.attempts.map(a => a.id));
                (src.attempts || []).forEach(a => { if (a && a.id && !known.has(a.id)) { b.attempts.push(a); attempts++; } });
                b.attempts.sort((x, y) => x.ts - y.ts);
                Object.keys(src.qstats || {}).forEach(uid => {
                    const inc = src.qstats[uid], cur = b.qstats[uid];
                    if (!cur || (inc.last || 0) > (cur.last || 0)) {
                        // keep user-authored data if the winner lacks it
                        const merged = Object.assign({}, inc);
                        if (cur) { merged.note = inc.note || cur.note || ''; merged.flag = inc.flag || cur.flag || false; }
                        b.qstats[uid] = merged; qstats++;
                    } else if (inc.note && !cur.note) { cur.note = inc.note; }
                });
                Object.keys(src.sessions || {}).forEach(sid => { if (!b.sessions[sid]) b.sessions[sid] = src.sessions[sid]; });
                if (Array.isArray(src.reports)) {
                    b.reports = b.reports || [];
                    const have = new Set(b.reports.map(r => r.id));
                    src.reports.forEach(r => { if (r && r.id && !have.has(r.id)) b.reports.push(r); });
                }
                if (src.meta && typeof src.meta === 'object') { b.meta = b.meta || {}; Object.keys(src.meta).forEach(k => { if (b.meta[k] === undefined) b.meta[k] = src.meta[k]; }); }
            });
            if (App.util.isObj(obj.studyProgress)) {
                const progress = api.getStudyProgress();
                Object.entries(obj.studyProgress).forEach(([id, entry]) => {
                    if (!/^(CLF|DVA|SAA)-\d{2}$/.test(id) || !entry || typeof entry.done !== 'boolean' || !Number.isFinite(entry.updatedAt)) return;
                    if (!progress[id] || entry.updatedAt > progress[id].updatedAt) {
                        progress[id] = { done: entry.done, updatedAt: entry.updatedAt };
                    }
                });
                ensure().studyProgress = progress;
            }
            if (Array.isArray(obj.studyItems)) {
                const items = new Map(api.listStudyItems().map(item => [item.id, item]));
                for (const entry of obj.studyItems) {
                    const item = App.studyItems.normalize(entry);
                    if (!item) continue;
                    const existing = items.get(item.id);
                    if (!existing || (existing.kind === item.kind && item.updatedAt > existing.updatedAt)) items.set(item.id, item);
                }
                ensure().studyItems = [...items.values()];
            }
            if (save() && backend.flush) backend.flush();
            return { attempts, qstats };
        }
    };
    return api;
};

App.storage = App.createStorage(App.defaultBackend());
App.storageKind = 'memory';

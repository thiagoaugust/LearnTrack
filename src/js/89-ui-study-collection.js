/* Course and book tracking, plus their summary on the exam picker. */
(function () {
    const { el, uid } = App.util;
    const { $, btn } = App.ui;
    const t = App.t;
    const hint = key => el('p', { class: 'hint', text: t(key) });
    const dateOf = attempt => new Date(attempt.ts).toLocaleString(App.lang);
    const resultOf = attempt => t('studyTestResult', { ...attempt, date: dateOf(attempt) });

    function bookCover(value, preview = false) {
        const url = App.studyItems.webUrl(value);
        if (!url) return null;
        const image = el('img', {
            class: 'learning-cover', alt: preview ? t('studyBookCoverPreview') : '',
            loading: preview ? 'eager' : 'lazy', decoding: 'async', referrerPolicy: 'no-referrer',
            onerror: () => preview ? image.replaceWith(hint('studyBookCoverUnavailable')) : image.remove(),
            src: url
        });
        return image;
    }

    function meter(item) {
        const count = el('span', { class: 'study-count' });
        const pct = el('strong', { class: 'study-percent' });
        const bar = el('progress', { max: 1, aria: { label: item.title } });
        const status = el('span', { class: 'chip' });
        const node = el('div', { class: 'study-meter learning-meter' },
            el('div', { class: 'study-meter-label' }, count, pct), bar, status);
        function update(current) {
            const progress = App.studyItems.progress(current);
            count.textContent = t(current.kind === 'course' ? 'studyLessonsCount' : 'studyPagesCount', progress);
            pct.textContent = progress.pct + '%';
            bar.max = progress.total || 1;
            bar.value = progress.done;
            status.textContent = t('studyStatus_' + progress.status);
        }
        update(item);
        return { node, update };
    }

    function overviewList(title, empty, items) {
        return el('section', { class: 'card learning-overview-card' }, el('h3', { text: t(title) }),
            items.length ? el('ul', { class: 'learning-list' }, items.map(({ item, pct }) =>
                el('li', {}, el('button', { class: 'learning-item-link', type: 'button', onclick: () => App.ui.openStudyCollection(item.id) },
                    el('span', { class: 'learning-cover-row' }, bookCover(item.coverUrl), el('span', { text: item.title })),
                    el('strong', { text: pct + '%' }))))) : hint(empty));
    }

    App.ui.studyOverview = function () {
        const active = App.storage.listStudyItems().map(item => ({ item, ...App.studyItems.progress(item) }))
            .filter(entry => entry.status === 'active');
        const latest = App.storage.latestCompletedTest();
        let result = hint('studyNoTests');
        if (latest) {
            const { examId, attempt } = latest;
            const matches = item => (item.id || item.file) === examId;
            const test = App.loader.catalog().find(matches) || App.loader.baseCatalog().find(matches);
            const material = attempt.studyItemId && App.storage.getStudyItem(attempt.studyItemId);
            result = el('div', { class: 'learning-result', id: 'study-latest-result' },
                el('strong', { text: attempt.title || App.loc(test?.title) || t('studyTestTitle') }),
                material ? el('span', { class: 'hint', text: material.title }) : null,
                el('time', { class: 'hint', dateTime: new Date(attempt.ts).toISOString(), text: dateOf(attempt) }),
                el('span', { class: 'learning-score', text: attempt.pct + '%' }),
                el('span', { class: 'hint', text: t('scoreLine', { c: attempt.correct, n: attempt.total }) }));
        }
        return el('section', { class: 'learning-overview', 'aria-labelledby': 'learning-overview-title' },
            el('div', { class: 'learning-head' },
                el('h2', { id: 'learning-overview-title', text: t('studyOverview') }),
                btn(t('studyManage'), 'book', 'btn-secondary btn-sm', () => App.ui.openStudyCollection(), { id: 'study-manage' })),
            el('div', { class: 'learning-overview-grid' },
                overviewList('studyActiveCourses', 'studyNoActiveCourses', active.filter(entry => entry.item.kind === 'course')),
                overviewList('studyActiveBooks', 'studyNoActiveBooks', active.filter(entry => entry.item.kind === 'book')),
                el('section', { class: 'card learning-overview-card', id: 'study-latest-test' }, el('h3', { text: t('studyLatestTest') }), result)));
    };

    function field(label, input) {
        return el('div', { class: 'field' }, el('label', { for: input.id, text: t(label) }), input);
    }

    function titleInput(id, value) {
        return el('input', { id, type: 'text', value, required: true, maxLength: 160 });
    }

    function roadmapFields(chapters) {
        const list = el('div', { class: 'learning-chapters' });
        function addChapter(chapter, focus) {
            const id = chapter?.id || uid();
            const name = titleInput('study-chapter-' + id, chapter?.title || '');
            const lessons = el('div', {});
            const row = el('fieldset', { class: 'learning-chapter-fields', dataset: { id } },
                el('legend', { text: t('studyChapter') }),
                field('studyChapterTitle', name), lessons,
                el('div', { class: 'toolbar' },
                    btn(t('studyAddLesson'), 'plus', 'btn-sm', () => addLesson(null, true)),
                    btn(t('studyRemoveChapter'), 'trash', 'btn-ghost btn-sm', () => row.remove())));
            function addLesson(lesson, focusLesson) {
                const lessonId = lesson?.id || uid();
                const input = titleInput('study-lesson-' + lessonId, lesson?.title || '');
                const entry = el('div', { class: 'learning-lesson-fields', dataset: { id: lessonId, done: Boolean(lesson?.done) } },
                    field('studyLessonTitle', input),
                    btn('', 'trash', 'btn-ghost btn-sm', () => entry.remove(), { 'aria-label': t('studyRemoveLesson'), title: t('studyRemoveLesson') }));
                lessons.appendChild(entry);
                if (focusLesson) input.focus();
            }
            list.appendChild(row);
            (chapter?.lessons || [null]).forEach(lesson => addLesson(lesson, false));
            if (focus) name.focus();
        }
        (chapters || []).forEach(chapter => addChapter(chapter, false));
        const node = el('div', { class: 'learning-roadmap-fields' }, el('h3', { text: t('studyRoadmap') }), list,
            btn(t('studyAddChapter'), 'plus', 'btn-secondary btn-sm', () => addChapter(null, true), { id: 'study-add-chapter' }));
        function values() {
            return [...list.children].map(chapter => ({
                id: chapter.dataset.id, title: chapter.querySelector('input').value,
                lessons: [...chapter.querySelectorAll('.learning-lesson-fields')].map(lesson => ({
                    id: lesson.dataset.id, title: lesson.querySelector('input').value, done: lesson.dataset.done === 'true'
                }))
            }));
        }
        return { node, values };
    }

    function editItem(kind, existing) {
        const course = kind === 'course';
        const id = existing?.id || uid();
        const name = titleInput('study-item-name', existing?.title || '');
        const url = course ? el('input', { id: 'study-course-url', type: 'url', value: existing?.url || '', placeholder: 'https://' }) : null;
        const coverUrl = course ? null : el('input', { id: 'study-book-cover-url', type: 'url', value: existing?.coverUrl || '', placeholder: 'https://' });
        const preview = course ? null : el('div', { class: 'learning-cover-preview', aria: { live: 'polite' } });
        if (coverUrl) {
            let previewTimer;
            const existingCover = bookCover(coverUrl.value, true);
            if (existingCover) {
                preview.classList.add('has-cover');
                preview.appendChild(existingCover);
            }
            coverUrl.addEventListener('input', () => {
                clearTimeout(previewTimer);
                const url = App.studyItems.webUrl(coverUrl.value);
                preview.replaceChildren();
                preview.classList.toggle('has-cover', Boolean(url));
                if (url) previewTimer = setTimeout(() => {
                    if (preview.isConnected) preview.appendChild(bookCover(url, true));
                }, 250);
            });
        }
        const pages = course ? null : el('input', { id: 'study-total-pages', type: 'number', min: Math.max(1, existing?.page || 0), step: 1, required: true, value: existing?.pages ?? '' });
        const roadmap = course ? roadmapFields(existing?.chapters) : null;
        const error = el('div', { class: 'learning-form-error', role: 'alert' });
        const form = el('form', { class: 'learning-item-form', onsubmit: save },
            field(course ? 'studyCourseTitle' : 'studyBookTitle', name),
            course ? field('studyCourseUrl', url) : field('studyTotalPages', pages),
            coverUrl ? field('studyBookCoverUrl', coverUrl) : null,
            preview,
            roadmap?.node, error,
            el('div', { class: 'toolbar' },
                btn(t('edSave'), 'check', '', null, { type: 'submit', id: 'study-save-item' }),
                btn(t('cancelBtn'), '', 'btn-ghost', () => modal.close())));
        const modal = App.ui.modal({
            title: t(course ? existing ? 'studyEditCourse' : 'studyNewCourse' : existing ? 'studyEditBook' : 'studyNewBook'),
            body: form, wide: course
        });
        function save(event) {
            event.preventDefault();
            const current = existing && App.storage.getStudyItem(id);
            if (existing && !current) return;
            const common = { id, kind, title: name.value, quizzes: current?.quizzes || [] };
            let item;
            if (course) {
                if (App.studyItems.webUrl(url.value) === null) { error.textContent = t('studyInvalidUrl'); url.focus(); return; }
                const chapters = roadmap.values();
                if (chapters.some(chapter => !chapter.title.trim() || !chapter.lessons.length || chapter.lessons.some(lesson => !lesson.title.trim()))) {
                    error.textContent = t('studyInvalidChapters'); return;
                }
                item = { ...common, url: url.value, chapters };
            } else {
                if (App.studyItems.webUrl(coverUrl.value) === null) { error.textContent = t('studyInvalidUrl'); coverUrl.focus(); return; }
                item = { ...common, pages: pages.valueAsNumber, page: current?.page || 0, coverUrl: coverUrl.value };
            }
            if (!App.storage.saveStudyItem(item)) { error.textContent = t('studyInvalidItem'); return; }
            modal.close();
            App.ui.openStudyCollection(id);
        }
    }

    function collectionList(kind, items) {
        const course = kind === 'course';
        return el('section', { class: 'card learning-collection-card' },
            el('div', { class: 'learning-head' }, el('h2', { text: t(course ? 'studyCourses' : 'studyBooks') }),
                btn(t(course ? 'studyNewCourse' : 'studyNewBook'), 'plus', 'btn-sm', () => editItem(kind))),
            items.length ? el('ul', { class: 'learning-list' }, items.map(item =>
                el('li', { class: 'learning-cover-row' }, bookCover(item.coverUrl),
                    el('div', { class: 'learning-cover-content' },
                        el('button', { class: 'learning-item-link', type: 'button', onclick: () => App.ui.openStudyCollection(item.id) }, item.title),
                        meter(item).node)))) : hint(course ? 'studyEmptyCourses' : 'studyEmptyBooks'));
    }

    function readingProgress(item, update) {
        const page = el('input', { id: 'study-current-page', type: 'number', min: 0, max: item.pages, step: 1, value: item.page, required: true });
        return el('form', { class: 'learning-reading-form', onsubmit: event => {
            event.preventDefault();
            const current = App.storage.getStudyItem(item.id);
            if (!current) return;
            const next = { ...current, page: page.valueAsNumber };
            if (App.storage.saveStudyItem(next)) { update(next); App.ui.toast(t('studySaved')); }
            else App.ui.toast(t('studyPageRange', { total: current.pages }));
        } }, field('studyCurrentPage', page), btn(t('studySavePage'), 'check', '', null, { type: 'submit' }));
    }

    function chapterCard(item, chapter, update) {
        const status = el('span', { class: 'study-count' });
        function refresh(ch) {
            const done = ch.lessons.filter(lesson => lesson.done).length;
            const count = t('studyLessonsCount', { done, total: ch.lessons.length });
            status.textContent = done === ch.lessons.length ? count + ' · ' + t('studyStatus_complete') : count;
        }
        refresh(chapter);
        return el('section', { class: 'learning-chapter' },
            el('div', { class: 'learning-head' }, el('h3', { text: chapter.title }), status),
            el('ul', { class: 'study-topics' }, chapter.lessons.map(lesson => {
                const check = el('input', { type: 'checkbox', checked: lesson.done, onchange: () => {
                    const current = App.storage.getStudyItem(item.id);
                    const entry = current?.chapters.find(ch => ch.id === chapter.id);
                    const saved = entry?.lessons.find(les => les.id === lesson.id);
                    if (!saved) { App.ui.renderStudyCollection(); return; }
                    const previous = saved.done;
                    saved.done = check.checked;
                    if (!App.storage.saveStudyItem(current)) { check.checked = previous; return; }
                    refresh(entry);
                    update(current);
                } });
                return el('li', {}, el('label', { class: 'learning-lesson' }, check, el('span', { text: lesson.title })));
            })));
    }

    function linkQuiz(itemId, quizId, quizTitle) {
        const current = App.storage.getStudyItem(itemId);
        if (!current) return false;
        if (!current.quizzes.some(quiz => quiz.id === quizId)) current.quizzes.push({ id: quizId, title: App.loc(quizTitle) || quizId });
        if (!App.storage.saveStudyItem(current)) return false;
        App.ui.openStudyCollection(itemId);
        return true;
    }

    async function startQuiz(item, quiz, pending, button) {
        const storage = App.storage;
        button.disabled = true;
        try {
            const exam = await App.loader.loadByName('local:' + quiz.id);
            if (storage !== App.storage || App.state.screen !== 'study-collection' || App.state.studyItemId !== item.id || !button.isConnected) return;
            if (!pending && !exam.questions.length) { App.ui.toast(t('modeEmpty')); return; }
            App.state.exam = exam;
            if (pending) { App.ui.resumeSession(App.Session.fromJSON(pending)); return; }
            App.ui.beginSession(App.Session.create(exam.questions, {
                examId: exam.id, modeId: 'all', modeLabel: App.loc(exam.title), studyItemId: item.id,
                timerMode: 'none', threshold: exam.settings.passThreshold, shuffleOptions: exam.settings.shuffleOptions,
                scoring: App.scoring.resolve(exam, null, storage.getPref('scoring'))
            }));
        } catch (e) { App.ui.toast(t('studyQuizUnavailable')); }
        finally { button.disabled = false; }
    }

    function quizRow(item, quiz, entry) {
        const title = App.loc(entry?.title) || quiz.title || quiz.id;
        const attempts = App.storage.listStudyAttempts(item.id, quiz.id);
        const pending = entry && App.storage.listSessions(quiz.id).find(session => session.studyItemId === item.id);
        const button = entry ? btn(t(pending ? 'resumeBtn' : 'studyStartQuiz'), 'play', 'btn-sm', () => startQuiz(item, quiz, pending, button)) : null;
        return el('li', {},
            el('div', { class: 'learning-head' }, el('strong', { text: title }), button),
            entry ? null : hint('studyQuizUnavailable'),
            attempts.length ? el('details', { class: 'learning-history' },
                el('summary', { text: resultOf(attempts[0]), 'aria-label': t('studyQuizHistory') + ' · ' + resultOf(attempts[0]) }),
                el('ol', {}, attempts.map(attempt => el('li', { text: resultOf(attempt) })))) : hint('studyPlanNoAttempts'));
    }

    function quizzesCard(item) {
        const library = new Map(App.library.list().map(entry => [entry.id, entry]));
        const available = [...library.values()].filter(entry => !item.quizzes.some(quiz => quiz.id === entry.id));
        const editor = {
            onSaved: (id, title) => linkQuiz(item.id, id, title),
            onBack: () => App.ui.openStudyCollection(item.id)
        };
        const select = el('select', { id: 'study-library-quiz', required: true },
            el('option', { value: '', text: t('studyChooseQuiz') }),
            available.map(entry => el('option', { value: entry.id, text: App.loc(entry.title) || entry.id })));
        return el('section', { class: 'card learning-collection-card', id: 'study-item-quizzes' },
            el('div', { class: 'learning-head' }, el('h2', { text: t('studyQuizzes') }),
                el('div', { class: 'toolbar' },
                    btn(t('studyNewQuiz'), 'plus', 'btn-secondary btn-sm', () => App.ui.openEditor(null, editor)),
                    btn(t('studyImportQuiz'), 'upload', 'btn-secondary btn-sm', () => App.ui.openWizard(editor)))),
            item.quizzes.length ? el('ul', { class: 'learning-list' }, item.quizzes.map(quiz => quizRow(item, quiz, library.get(quiz.id)))) : hint('studyNoQuizzes'),
            available.length ? el('form', { class: 'learning-reading-form', onsubmit: event => {
                event.preventDefault();
                const entry = library.get(select.value);
                if (entry) linkQuiz(item.id, entry.id, entry.title);
            } }, field('studyQuizFromLibrary', select), btn(t('studyLinkQuiz'), 'check', 'btn-sm', null, { type: 'submit' })) : null);
    }

    function detail(item) {
        const course = item.kind === 'course';
        const progress = meter(item);
        const url = course && App.studyItems.webUrl(item.url);
        return el('div', { class: 'learning-detail' },
            el('div', { class: 'learning-head' },
                el('h1', { id: 'study-collection-title', tabindex: '-1', text: item.title }),
                el('div', { class: 'toolbar' },
                    url ? el('a', { class: 'btn btn-secondary btn-sm', text: t('studyOpenCourse'), href: url, target: '_blank', rel: 'noopener noreferrer' }) : null,
                    btn(t(course ? 'studyEditCourse' : 'studyEditBook'), 'note', 'btn-secondary btn-sm', () => editItem(item.kind, item)))),
            el('div', { class: 'card learning-collection-card learning-cover-row', id: 'study-item-progress' },
                bookCover(item.coverUrl), el('div', { class: 'learning-cover-content' }, progress.node,
                    course ? null : readingProgress(item, progress.update))),
            course ? el('section', { class: 'card learning-collection-card' }, el('h2', { text: t('studyRoadmap') }),
                item.chapters.length ? item.chapters.map(chapter => chapterCard(item, chapter, progress.update)) : hint('studyNoChapters')) : null,
            quizzesCard(item));
    }

    App.ui.renderStudyCollection = function () {
        const item = App.state.studyItemId && App.storage.getStudyItem(App.state.studyItemId);
        const view = $('view-study-collection');
        const items = item ? [] : App.storage.listStudyItems();
        view.replaceChildren(
            btn(t(item ? 'studyCollection' : 'backBtn'), 'back', 'btn-ghost btn-sm learning-back', () =>
                item ? App.ui.openStudyCollection() : App.ui.goHome()),
            item ? detail(item) : el('div', {},
                el('h1', { id: 'study-collection-title', tabindex: '-1', text: t('studyCollection') }),
                el('div', { class: 'learning-collection-grid' },
                    collectionList('course', items.filter(entry => entry.kind === 'course')),
                    collectionList('book', items.filter(entry => entry.kind === 'book')))));
    };

    App.ui.openStudyCollection = function (id) {
        App.state.studyItemId = id || null;
        App.state.exam = null;
        App.ui.renderStudyCollection();
        App.ui.show('study-collection');
        $('study-collection-title').focus({ preventScroll: true });
    };
})();

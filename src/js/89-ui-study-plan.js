/* UI: AWS study roadmap with per-profile completion and linked exam history. */
(function () {
    const { el, icon } = App.util;
    const $ = App.ui.$;
    const tracks = App.studyTracks;
    const topicsOf = track => track.groups.flatMap(group => group.topics);
    const allTopics = tracks.flatMap(topicsOf);
    let selection = null;

    function countDone(topics, progress) {
        return topics.filter(topic => progress[topic.id]?.done).length;
    }

    function progressMeter(title, topics, showPercent) {
        const count = el('span', { class: 'study-count' });
        const percent = showPercent ? el('strong', { class: 'study-percent' }) : null;
        const bar = el('progress', { max: topics.length });
        bar.setAttribute('aria-label', title);
        const node = el('span', { class: 'study-meter' },
            el('span', { class: 'study-meter-label' }, count, percent), bar);

        function update(progress) {
            const done = countDone(topics, progress);
            count.textContent = App.t('studyPlanCount', { done, total: topics.length });
            if (percent) percent.textContent = Math.round(100 * done / topics.length) + '%';
            bar.value = done;
        }
        return { node, update };
    }

    function renderNext(panel, topics, progress) {
        const topic = topics.find(item => !progress[item.id]?.done);
        panel.replaceChildren(el('h3', { text: App.t('studyPlanNext') }),
            topic ? el('button', { class: 'study-next-link', type: 'button', onclick: () => $('study-topic-' + topic.id).focus() },
                el('span', {}, el('small', { text: topic.id }), el('strong', { text: topic.title })),
                icon('next')) : el('p', { class: 'hint', text: App.t('studyPlanComplete') }));
    }

    function openExamLink(exam, ...children) {
        return el('a', {
            href: '?content=' + encodeURIComponent(exam.file),
            onclick: event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                App.ui.gotoExam(exam.file);
            }
        }, ...children);
    }

    function renderReview(track) {
        const catalog = App.loader.baseCatalog();
        const review = App.studyReview(track, catalog, App.storage);
        const heading = el('h3', { id: 'study-review-title', text: App.t('studyReviewTitle') });
        const panel = el('section', { class: 'card study-review', 'aria-labelledby': heading.id }, heading);
        if (!review) {
            const exam = catalog.find(item => item.studyDiagnostic?.track === track.code);
            panel.appendChild(el('p', { class: 'hint', text: App.t('studyReviewStart') }));
            if (exam) panel.appendChild(openExamLink(exam, App.t('studyReviewOpen')));
            return panel;
        }

        const date = new Date(review.attempt.ts).toLocaleDateString(App.lang);
        const result = App.t('studyReviewSource', { ...review.attempt, date });
        panel.appendChild(el('p', { class: 'hint', text: review.blank ? result + ' · ' + App.t('studyReviewBlank', { n: review.blank }) : result }));
        if (!review.hasDetails) {
            panel.appendChild(el('p', { class: 'study-review-status', text: App.t('studyReviewNoDetails') }));
        } else if (review.priorities.length) {
            panel.appendChild(el('ol', { class: 'study-review-list' }, review.priorities.map(({ topic, errors }) => {
                const target = 'study-topic-' + topic.id;
                const count = errors === 1 ? App.t('studyReviewOneError') : App.t('studyReviewErrors', { n: errors });
                return el('li', {}, el('a', {
                    class: 'study-review-item',
                    href: '#' + target,
                    onclick: event => { event.preventDefault(); $(target).focus(); }
                }, el('span', {}, el('span', { class: 'study-topic-id', text: topic.id }), ' ', el('strong', { text: topic.title })),
                el('small', { class: 'study-review-count', text: count })));
            })));
        } else if (!review.unmapped) {
            panel.appendChild(el('p', { class: 'study-review-status', text: App.t('studyReviewNoErrors') }));
        }
        if (review.unmapped) {
            panel.appendChild(el('p', { class: 'hint study-review-status', text: App.t('studyReviewUnmapped', { n: review.unmapped }) }));
        }
        return panel;
    }

    function renderMocks(track) {
        const sources = App.discovery.done ? App.loader.catalog() : [...App.loader.baseCatalog(), ...App.library.list()];
        const exams = new Map(sources.map(exam => [exam.id || exam.file, exam]));
        const prefix = track.code.toLowerCase();
        const list = el('ul', { class: 'study-mock-list' });
        for (const [id, exam] of exams) {
            const code = App.loc(exam.code) || '';
            if (code !== track.code && !code.startsWith(track.code + ' ') && !id.toLowerCase().startsWith(prefix + '-')) continue;

            const attempts = App.storage.listAttempts(id);
            const last = attempts.reduce((latest, attempt) => !latest || attempt.ts >= latest.ts ? attempt : latest, null);
            const result = last ? App.t('studyPlanLastAttempt', last) : App.t('studyPlanNoAttempts');
            const link = openExamLink(exam, el('span', { text: App.loc(exam.title) || exam.file }), icon('next', 16));
            list.appendChild(el('li', {}, link, el('p', { class: 'hint', text: result })));
        }
        return el('section', { class: 'card study-aside-card' },
            el('h3', { text: App.t('studyPlanMocks') }),
            list.childElementCount ? list : el('p', { class: 'hint', text: App.t('studyPlanNoMocks') }));
    }

    function renderSchedule(track) {
        return el('section', { class: 'card study-aside-card' },
            el('h3', { text: App.t('studyPlanSchedule') }),
            el('dl', { class: 'study-schedule' }, track.schedule.map(([weeks, description]) =>
                el('div', {}, el('dt', { text: weeks }), el('dd', { text: description })))),
            el('p', { class: 'study-milestone', text: track.milestone }));
    }

    function renderGroup(group, progress, onChange) {
        return el('section', { class: 'card study-domain' },
            el('div', { class: 'study-domain-head' }, el('h3', { text: group.title }),
                el('small', { text: App.t('studyPlanWeight', { pct: group.weight }) })),
            el('ul', { class: 'study-topics' }, group.topics.map(topic => {
                const input = el('input', {
                    id: 'study-topic-' + topic.id,
                    type: 'checkbox',
                    checked: !!progress[topic.id]?.done,
                    'aria-labelledby': 'study-title-' + topic.id,
                    'aria-describedby': 'study-verify-' + topic.id
                });
                input.addEventListener('change', () => {
                    if (App.storage.setStudyTopicDone(topic.id, input.checked)) onChange();
                    else input.checked = !input.checked;
                });
                return el('li', {}, el('label', { class: 'study-topic' }, input,
                    el('span', { class: 'study-topic-id', text: topic.id }),
                    el('span', { class: 'study-topic-body' },
                        el('strong', { id: 'study-title-' + topic.id, text: topic.title }),
                        el('span', { id: 'study-verify-' + topic.id, text: topic.verify }))));
            })));
    }

    App.ui.openStudyPlan = function () {
        App.ui.renderStudyPlan();
        App.ui.show('study-plan');
        $('study-plan-title').focus({ preventScroll: true });
    };

    App.ui.renderStudyPlan = function () {
        const current = App.storage.getStudyProgress();
        const track = selection || tracks.find(item => topicsOf(item).some(topic => !current[topic.id]?.done)) || tracks[0];
        const topics = topicsOf(track);
        const overview = progressMeter(App.t('studyPlanOverall'), allTopics, true);
        const next = el('section', { class: 'card study-aside-card study-next' });
        const cards = tracks.map(item => {
            const meter = progressMeter(item.title, topicsOf(item));
            const node = el('button', {
                class: 'study-track',
                id: 'study-track-' + item.code,
                type: 'button',
                'aria-pressed': String(item === track),
                onclick: () => {
                    if (item === track) return;
                    selection = item;
                    App.ui.renderStudyPlan();
                    $('study-track-' + item.code).focus({ preventScroll: true });
                }
            }, el('span', { class: 'study-track-code' }, el('span', { text: item.code }), icon('next', 17)),
            el('strong', { class: 'study-track-title', text: item.title }),
            el('span', { class: 'study-weeks', text: item.weeks }), meter.node);
            return { node, update: meter.update };
        });

        function updateProgress() {
            const progress = App.storage.getStudyProgress();
            overview.update(progress);
            cards.forEach(card => card.update(progress));
            renderNext(next, topics, progress);
        }

        function goBack() {
            if (App.state.exam) { App.ui.renderDashboard(); App.ui.show('dashboard'); }
            else App.ui.showPicker(App.state.loadError);
            $('study-plan-btn').focus();
        }

        $('view-study-plan').replaceChildren(
            App.ui.btn(App.t('backBtn'), 'back', 'btn-ghost btn-sm study-back', goBack),
            el('div', { class: 'card study-overview' },
                el('div', {},
                    el('span', { class: 'study-overline', text: 'Certificações AWS' }),
                    el('h1', { id: 'study-plan-title', tabindex: '-1', text: App.t('studyPlanTitle') })),
                el('div', { class: 'study-overview-meter', role: 'status' },
                    el('h2', { text: App.t('studyPlanOverall') }), overview.node)),
            el('div', { class: 'study-tracks' }, cards.map(card => card.node)),
            el('div', { class: 'study-layout' },
                el('section', { class: 'study-checklist', 'aria-labelledby': 'study-track-title' },
                    el('div', { class: 'study-checklist-head' },
                        el('h2', { id: 'study-track-title', text: track.title }),
                        el('a', { href: track.guide, text: App.t('studyPlanGuide') })),
                    renderReview(track),
                    track.groups.map(group => renderGroup(group, current, updateProgress))),
                el('aside', { class: 'study-aside' }, next, renderMocks(track), renderSchedule(track))));
        updateProgress();
    };
})();

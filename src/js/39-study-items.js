/* User-created courses and books. Completion is derived from their saved progress. */
App.studyItems = (function () {
    const title = value => typeof value === 'string' ? value.trim() : '';
    const idOk = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id);

    function webUrl(value) {
        const text = title(value);
        if (!text) return '';
        try {
            const url = new URL(text);
            return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
        } catch (e) { return null; }
    }

    function chaptersOf(chapters) {
        if (!Array.isArray(chapters)) return null;
        const ids = new Set();
        function valid(entry) {
            if (!entry || !idOk(entry.id) || !title(entry.title) || ids.has(entry.id)) return false;
            ids.add(entry.id);
            return true;
        }
        const list = [];
        for (const chapter of chapters) {
            if (!valid(chapter) || !Array.isArray(chapter.lessons) || !chapter.lessons.length) return null;
            const lessons = [];
            for (const lesson of chapter.lessons) {
                if (!valid(lesson) || typeof lesson.done !== 'boolean') return null;
                lessons.push({ id: lesson.id, title: title(lesson.title), done: lesson.done });
            }
            list.push({ id: chapter.id, title: title(chapter.title), lessons });
        }
        return list;
    }

    function normalize(item) {
        if (!item || !idOk(item.id) || !title(item.title) || !Number.isFinite(item.updatedAt)) return null;
        const quizzes = new Map();
        if (Array.isArray(item.quizzes)) item.quizzes.forEach(quiz => {
            if (quiz && title(quiz.id) && !quizzes.has(quiz.id)) quizzes.set(quiz.id, { id: quiz.id, title: title(quiz.title) });
        });
        const common = { id: item.id, kind: item.kind, title: title(item.title), quizzes: [...quizzes.values()], updatedAt: item.updatedAt };
        if (item.kind === 'book') {
            const { pages, page } = item;
            const coverUrl = webUrl(item.coverUrl);
            if (!Number.isSafeInteger(pages) || pages < 1 || !Number.isSafeInteger(page) || page < 0 || page > pages) return null;
            return coverUrl !== null ? { ...common, pages, page, coverUrl } : null;
        }
        if (item.kind !== 'course') return null;
        const url = webUrl(item.url);
        const chapters = chaptersOf(item.chapters);
        return url !== null && chapters ? { ...common, url, chapters } : null;
    }

    function progress(item) {
        let done = item.page, total = item.pages;
        if (item.kind === 'course') {
            const lessons = item.chapters.flatMap(chapter => chapter.lessons);
            done = lessons.filter(lesson => lesson.done).length;
            total = lessons.length;
        }
        const status = !done ? 'planned' : done === total ? 'complete' : 'active';
        const pct = status === 'active' ? Math.max(1, Math.min(99, Math.round(100 * done / total))) : status === 'complete' ? 100 : 0;
        return { done, total, pct, status };
    }

    return { webUrl, normalize, progress };
})();

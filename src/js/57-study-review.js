/* Review priorities use submitted attempts and the question IDs saved in their answers. */
App.studyReview = function (track, catalog, storage) {
    let attempt = null;
    let topicIdsByQuestion;
    for (const exam of catalog) {
        const diagnostic = exam.studyDiagnostic;
        if (diagnostic?.track !== track.code) continue;
        for (const candidate of storage.listAttempts(exam.id)) {
            if (candidate.mode !== diagnostic.mode || candidate.studyMode) continue;
            if (!attempt || candidate.ts >= attempt.ts) {
                attempt = candidate;
                topicIdsByQuestion = diagnostic.topicIdsByQuestion;
            }
        }
    }
    if (!attempt) return null;

    const topics = track.groups.flatMap(group => group.topics);
    const counts = new Map(topics.map(topic => [topic.id, 0]));
    const answers = Array.isArray(attempt.answers) ? attempt.answers : [];
    let blank = 0;
    let unmapped = 0;
    for (const [questionId, correct, , answered] of answers) {
        if (!answered) { blank++; continue; }
        if (correct) continue;
        const mapped = topicIdsByQuestion?.[questionId];
        const ids = new Set(Array.isArray(mapped) ? mapped.filter(id => counts.has(id)) : []);
        if (!ids.size) unmapped++;
        for (const id of ids) counts.set(id, counts.get(id) + 1);
    }

    const priorities = topics.map(topic => ({ topic, errors: counts.get(topic.id) }))
        .filter(item => item.errors > 0)
        .sort((a, b) => b.errors - a.errors);
    return { attempt, priorities, blank, unmapped, hasDetails: answers.length > 0 };
};

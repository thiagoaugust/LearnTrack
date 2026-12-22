/* Interface strings. Exam content can also use a dictionary of localized values. */
App.lang = 'pt-BR';
App.I18N = {
    chooseMode: 'Escolha como praticar', nTopics: '{n} tópicos', passChip: 'Aprovação a partir de {p}%', masteredShort: 'dominadas',
    attemptsChip: '{n} tentativas', attemptOne: '1 tentativa', inProgressChip: 'Em andamento', correctKpi: 'Corretas', wrongKpi: 'Incorretas', unansweredKpi: 'Sem resposta', timeKpi: 'Tempo',
    filterAll: 'Todas', filterWrong: 'Incorretas', filterUnanswered: 'Sem resposta', filterFlagged: 'Marcadas', answeredOf: '{a}/{n}',
    topicBreakdown: 'Resultados por tópico', scoreWord: 'pontuação',
    partialKpi: 'Parciais', partialBadge: 'Parcial · {p}%', pointsLine: 'Pontuação: {s} / {m} pontos', mandatoryFailedMsg: 'Questões obrigatórias sem resposta correta: {n}', mandatoryChip: 'Obrigatória',
    pauseBtn: 'Pausar', pauseLeft: 'Pausar ({n} restantes)', pauseNone: 'Sem pausas restantes', pausedTitle: 'Exame pausado', pausedText: 'O cronômetro está parado e a questão está oculta.', resumeExam: 'Retomar', paceAhead: '{n} adiantadas', paceBehind: '{n} atrasadas', paceOn: 'No ritmo', strictExpired: 'O tempo acabou enquanto você estava fora. O exame foi entregue.', printBtn: 'Imprimir ou salvar em PDF', printedOn: 'Impresso em {d}',
    timeRemaining: 'Tempo restante:',
    noExamTitle: 'Escolha um exame', noExamText: 'Selecione um dos exames disponíveis abaixo para começar a praticar.',
    availableExams: 'Exames disponíveis', switchExam: 'Exames:', noCatalog: 'Nenhum exame listado. Adicione arquivos .exam e gere o catálogo novamente (npm run build).',
    loading: 'Carregando…',
    loadFailedTitle: 'Não foi possível carregar o exame',
    errNotFound: 'O arquivo "{name}" não foi encontrado. Confira se ele está na mesma pasta de exam.html.',
    errNetwork: 'Não foi possível baixar "{name}". Confira o endereço e a conexão.',
    errParse: 'Não foi possível ler o arquivo "{name}": {detail}',
    errInvalid: 'O exame "{name}" tem {n} problemas. Primeiros problemas:',
    errNoRegister: 'O arquivo "{name}" não registrou um exame.',
    totalQuestions: 'Total de questões', nQuestions: '{n} questões', oneQuestion: '1 questão',
    distribution: 'Distribuição das questões', sessionConfig: 'Configuração da sessão', selectMode: 'Modo',
    startSession: 'Iniciar sessão', studyMode: 'Modo de estudo (confira cada resposta na hora)',
    examModeHint: 'No modo de exame, você pode mudar as respostas e conferi-las no final.',
    studyModeHint: 'No modo de estudo, confira cada resposta na hora e leia a explicação.',
    count: 'Número de questões', timerLabel: 'Cronômetro', timerDefault: 'Padrão', timerNone: 'Sem cronômetro',
    timerPerQuestion: 'Por questão ({s} s)', timerTotal: 'Total ({m} min)',
    modeGroupExam: 'Modos de exame', modeGroupPractice: 'Prática', modeGroupTopics: 'Por tópico',
    modeAll: 'Banco completo (todas as {n} questões)', modeTopic: 'Tópico: {t}',
    modeReview: 'Revisão espaçada (questões pendentes)', modeMistakes: 'Meus erros',
    modeFlagged: 'Questões marcadas', modeUnseen: 'Questões inéditas', modeDifficulty: 'Dificuldade: {d}',
    diffEasy: 'Fácil', diffMedium: 'Média', diffHard: 'Difícil',
    modeEmpty: 'Por enquanto, nenhuma questão se encaixa neste modo.',
    resumeTitle: 'Sessões em andamento', resumeBtn: 'Retomar', deleteBtn: 'Excluir',
    resumeInfo: '{mode} · {done}/{n} respondidas · {when}',
    confirmDeleteSession: 'Excluir esta sessão?',
    questionOf: 'Questão {i} de {n}', previous: 'Anterior', validate: 'Conferir resposta',
    next: 'Próxima questão', finish: 'Revisar e finalizar', finishNow: 'Finalizar exame', progress: 'Progresso',
    endScore: 'Finalizar e ver pontuação', explanation: 'Explicação', noExplanation: 'Nenhuma explicação disponível.',
    selectFirst: 'Selecione uma resposta antes de conferir.',
    flag: 'Marcar', unflag: 'Marcada', note: 'Anotação', notePlaceholder: 'Sua anotação sobre esta questão…',
    skip: 'Pular', keyboardHelp: 'Teclado: 1–6 ou A–F para selecionar · ← → para navegar · Enter para conferir ou avançar · M para marcar',
    legendAnswered: 'Respondida', legendUnanswered: 'Sem resposta', legendFlagged: 'Marcada',
    reviewTitle: 'Revise antes de finalizar', reviewText: 'Você respondeu a {a} de {n} questões. {u} sem resposta e {f} marcadas.',
    reviewBack: 'Voltar ao exame', reviewSubmit: 'Entregar e ver resultados',
    reviewUnanswered: 'Sem resposta', reviewFlagged: 'Marcadas',
    resultsTitle: 'Resultados', resultsSubtitle: 'Confira as questões e suas explicações abaixo.',
    scoreLine: 'Você acertou {c} de {n} questões.',
    pass: '✅ APROVADO — nota mínima de {t}% atingida', fail: '❌ REPROVADO — nota mínima de {t}% não atingida',
    correct: 'Correta', incorrect: 'Incorreta', unansweredBadge: 'Sem resposta', questionN: 'Questão {n}: {q}',
    yourAnswer: 'Sua resposta', correctAnswer: 'Resposta correta',
    backToMenu: 'Voltar ao menu principal', retryWrong: 'Praticar as questões que errei nesta sessão',
    themeTitle: 'Alternar entre tema claro e escuro',
    statsBtn: 'Estatísticas', statsTitle: 'Estatísticas', statsEmpty: 'Nenhuma tentativa. Conclua uma sessão para ver suas estatísticas.',
    statsAttempts: 'Tentativas', statsAccuracy: 'Taxa de acertos', statsAnswered: 'Respostas dadas',
    statsMastered: 'Questões dominadas', statsAvgTime: 'Tempo médio por questão', statsBest: 'Melhor pontuação',
    statsHistory: 'Histórico de pontuações', statsTopics: 'Acertos por tópico', statsHardest: 'Questões mais difíceis',
    statsNoHard: 'Ainda não há dados suficientes.', statsErrRate: '{p}% de erros ({w}/{n})',
    statsSeen: 'vista {n}×', backBtn: 'Voltar',
    exportBtn: 'Exportar progresso', importBtn: 'Importar progresso',
    importDone: 'Progresso importado: {a} tentativas e {q} registros de questões.', importFail: 'Não foi possível importar: {detail}',
    exportDone: 'Progresso exportado.',
    storageError: 'Não foi possível salvar seu progresso. O armazenamento está cheio ou desativado.',
    typeTrueFalse: 'Verdadeiro ou falso', hintOrdering: 'Coloque os itens na ordem correta.',
    hintMatching: 'Associe cada item ao correspondente.', hintNumeric: 'Digite um número.',
    moveUp: 'Mover para cima', moveDown: 'Mover para baixo', chooseOne: '— selecione —',
    sub: 'Parte {n}', unit: 'Unidade',
    offlineReady: 'Pronto para usar offline.', installHint: 'Instalar',
    justNow: 'agora mesmo', minutesAgo: 'há {n} min', hoursAgo: 'há {n} h', daysAgo: 'há {n} d',
    notDue: 'Nenhuma questão pendente para revisão. Veja as questões em que você tem menos domínio.',
    newFeature: 'Novo', skipLink: 'Pular para o conteúdo', timerQuestionLabel: 'Tempo da questão:', examCardMeta: '{n} questões · {t} tópicos', loadingExam: 'Carregando exame…', resultTime: 'Tempo gasto: {m}',
    continueSession: 'Continuar', done: 'concluído'
};

App.t = function (key, params) {
    let s = App.I18N[key] || key;
    Object.keys(params || {}).forEach(k => { s = s.split('{' + k + '}').join(params[k]); });
    return s;
};

App.loc = function (v, lang = App.lang) {
    if (v === undefined || v === null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    if (typeof lang !== 'string') lang = App.lang;
    return v[lang] || v[lang.split('-')[0]] || v.en || Object.values(v)[0] || '';
};

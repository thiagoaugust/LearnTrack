/* Trilhas AWS registradas em estudos/temas/tecnologia/Certificações/aws. */
App.studyTracks = [
    {
        code: "CLF-C02",
        title: "Fundamentos AWS",
        weeks: "Semanas 1–6",
        guide: "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
        milestone: "Semana 6 · Revisão e simulado de fundamentos",
        schedule: [
            ["1–2", "Conceitos de nuvem, Well-Architected, segurança e IAM."],
            ["3–4", "Infraestrutura, bancos, IA e integrações."],
            ["5", "Preços, ferramentas de custos e suporte."],
        ],
        groups: [
            { title: "Conceitos de nuvem", weight: 24, topics: [
                { id: "CLF-01", title: "Valor da nuvem e infraestrutura global", verify: "Explicar como a aplicação atende picos e indicar quando uma AZ, outra Region ou um ponto de presença resolve o requisito." },
                { id: "CLF-02", title: "Well-Architected e migração", verify: "Associar um problema a um pilar, escolher uma estratégia de migração e explicar como o custo muda no cenário." },
            ] },
            { title: "Segurança e conformidade", weight: 30, topics: [
                { id: "CLF-03", title: "Responsabilidade compartilhada", verify: "Atribuir atualização do sistema, proteção física e configuração de acesso ao responsável correto para cada serviço." },
                { id: "CLF-04", title: "Identidade e acesso", verify: "Escolher uma role para uma aplicação e explicar o resultado de uma simulação simples de política." },
                { id: "CLF-05", title: "Auditoria, conformidade e proteção", verify: "Escolher o recurso adequado para consultar um relatório de conformidade, identificar uma chamada de API, verificar a configuração de um recurso ou proteger uma aplicação." },
            ] },
            { title: "Tecnologia e serviços de nuvem", weight: 34, topics: [
                { id: "CLF-06", title: "Operação e implantação", verify: "Indicar a opção adequada para uma ação manual, um script, código de uma aplicação ou uma implantação repetível." },
                { id: "CLF-07", title: "Compute e escala", verify: "Escolher um modelo de execução para três cargas distintas e explicar o papel de balanceamento e escalabilidade." },
                { id: "CLF-08", title: "Redes e entrega", verify: "Desenhar um fluxo simples de acesso e diferenciar resolução de nomes, cache na borda e conectividade privada." },
                { id: "CLF-09", title: "Armazenamento", verify: "Escolher entre objeto, bloco e arquivo. Para S3, justificar a classe pela frequência de acesso, urgência de recuperação, necessidade de múltiplas AZs e custos de armazenamento e recuperação." },
                { id: "CLF-10", title: "Bancos de dados", verify: "Associar requisitos relacionais, chave-valor e cache ao serviço correspondente." },
                { id: "CLF-11", title: "Analytics e IA", verify: "Distinguir ingestão, preparação, consulta e visualização de dados e selecionar um serviço de IA para um caso simples." },
                { id: "CLF-12", title: "Integração e serviços complementares", verify: "Diferenciar fila, notificação e roteamento de eventos e associar os demais serviços à tarefa principal." },
            ] },
            { title: "Cobrança, preços e suporte", weight: 12, topics: [
                { id: "CLF-13", title: "Modelos de preço", verify: "Escolher uma opção a partir de previsibilidade, tolerância a interrupção e compromisso de uso." },
                { id: "CLF-14", title: "Gestão de custos", verify: "Distinguir estimativa prévia, análise de gasto, alerta de orçamento e alocação por tags." },
                { id: "CLF-15", title: "Suporte e recursos de ajuda", verify: "Escolher onde buscar orientação, acompanhar um evento de serviço ou encontrar recomendações para a conta." },
            ] },
        ]
    },
    {
        code: "DVA-C03",
        title: "Developer Associate",
        weeks: "Semanas 7–22",
        guide: "https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.html",
        milestone: "Semanas 20–21 · Simulados e revisão. Semana 22 · Janela-alvo da prova.",
        schedule: [
            ["7–11", "Começar pelo diagnóstico. Construir a API e o processamento assíncrono."],
            ["12–14", "Aplicar controles de segurança e verificar o acesso."],
            ["15–17", "Automatizar testes e deploy e demonstrar rollback."],
            ["18–19", "Diagnosticar um erro e medir o efeito de um ajuste."],
        ],
        groups: [
            { title: "Desenvolvimento com serviços AWS", weight: 30, topics: [
                { id: "DVA-01", title: "SDK e integrações resilientes", verify: "Demonstrar com teste que uma nova tentativa pode recuperar uma falha sem duplicar o efeito da operação." },
                { id: "DVA-02", title: "APIs e processamento por eventos", verify: "Implementar um fluxo que receba uma solicitação, processe um evento e encaminhe uma falha para inspeção." },
                { id: "DVA-03", title: "Persistência para aplicações", verify: "Definir a chave para um padrão de acesso e explicar o impacto de usar Scan nesse cenário." },
                { id: "DVA-04", title: "Desenvolvimento assistido por IA", verify: "Explicar o código sugerido, reproduzir o resultado com testes e documentar uma correção feita antes de usar a saída." },
            ] },
            { title: "Segurança", weight: 26, topics: [
                { id: "DVA-05", title: "Autenticação e autorização", verify: "Identificar quem autentica o usuário e qual identidade tem permissão para acessar o recurso." },
                { id: "DVA-06", title: "Segredos e proteção de dados", verify: "Configurar a aplicação para obter um valor protegido em execução e explicar o acesso necessário." },
                { id: "DVA-07", title: "Segurança no uso de serviços de IA", verify: "Revisar um fluxo e identificar quais dados podem ser enviados e registrados segundo as restrições do caso." },
            ] },
            { title: "Testes e deploy", weight: 22, topics: [
                { id: "DVA-08", title: "Empacotamento e configuração", verify: "Preparar um artefato reproduzível e usá-lo em um ambiente de teste com a configuração correta." },
                { id: "DVA-09", title: "Testes automatizados", verify: "Reproduzir um fluxo válido e pelo menos uma falha de integração e verificar o comportamento esperado." },
                { id: "DVA-10", title: "CI/CD e estratégias de implantação", verify: "Publicar uma nova versão, explicar como o tráfego é direcionado e demonstrar o caminho de rollback." },
            ] },
            { title: "Diagnóstico e otimização", weight: 22, topics: [
                { id: "DVA-11", title: "Observabilidade", verify: "Rastrear uma solicitação com erro e justificar qual evidência aponta para a etapa que falhou." },
                { id: "DVA-12", title: "Causa raiz", verify: "Formular uma hipótese a partir do sinal observado, testá-la e demonstrar se a correção resolveu o problema." },
                { id: "DVA-13", title: "Otimização de aplicações", verify: "Escolher um ajuste para um gargalo descrito e indicar como medir seu efeito." },
            ] },
        ]
    },
    {
        code: "SAA-C03",
        title: "Solutions Architect Associate",
        weeks: "Semanas 23–38",
        guide: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html",
        milestone: "Semanas 36–37 · Simulados e revisão. Semana 38 · Janela-alvo da prova.",
        schedule: [
            ["23–26", "Começar pelo diagnóstico. Desenhar a VPC e justificar os controles de acesso."],
            ["27–30", "Acrescentar resiliência e comparar opções de desempenho."],
            ["31–35", "Estimar custos e defender as decisões do diagrama."],
        ],
        groups: [
            { title: "Arquiteturas seguras", weight: 30, topics: [
                { id: "SAA-01", title: "Acesso aos recursos", verify: "Desenhar um fluxo de acesso e justificar onde conceder a permissão de menor privilégio." },
                { id: "SAA-02", title: "Isolamento e controles de rede", verify: "Desenhar o caminho do tráfego e indicar onde restringir acesso sem impedir o fluxo necessário." },
                { id: "SAA-03", title: "Proteção de dados", verify: "Escolher controles adequados para dados em trânsito e em repouso num cenário com requisitos explícitos." },
            ] },
            { title: "Arquiteturas resilientes", weight: 26, topics: [
                { id: "SAA-04", title: "Desacoplamento e componentes sem estado", verify: "Redesenhar um fluxo síncrono para lidar com falhas transitórias e picos, mantendo o processamento esperado." },
                { id: "SAA-05", title: "Alta disponibilidade", verify: "Justificar a topologia a partir de uma falha de instância, AZ ou Region." },
                { id: "SAA-06", title: "Backup e recuperação", verify: "Escolher uma estratégia de recuperação para requisitos de perda de dados e tempo de retorno." },
            ] },
            { title: "Arquiteturas de alto desempenho", weight: 24, topics: [
                { id: "SAA-07", title: "Armazenamento e transferência", verify: "Escolher um serviço e justificar o efeito do padrão de acesso sobre o desempenho." },
                { id: "SAA-08", title: "Compute e escalabilidade", verify: "Dimensionar conceitualmente uma solução para picos e apontar um limite relevante." },
                { id: "SAA-09", title: "Bancos e caching", verify: "Justificar uma mudança a partir de um gargalo de leitura, escrita ou latência." },
                { id: "SAA-10", title: "Redes e ingestão de dados", verify: "Selecionar um caminho de tráfego ou de dados conforme localização, latência, volume e necessidade de processamento." },
            ] },
            { title: "Arquiteturas com custo otimizado", weight: 20, topics: [
                { id: "SAA-11", title: "Compute e modelos de preço", verify: "Comparar duas opções de custo para a mesma carga e apontar a restrição operacional de cada uma." },
                { id: "SAA-12", title: "Custos de armazenamento e bancos", verify: "Reduzir custo em um caso sem ultrapassar o tempo de recuperação ou a latência exigida." },
                { id: "SAA-13", title: "Custos de rede", verify: "Apontar o provável custo dominante no diagrama e propor um ajuste que preserve conectividade e resiliência." },
            ] },
        ]
    },
];

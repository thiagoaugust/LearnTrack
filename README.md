# LearnTrack

LearnTrack é um aplicativo em português para fazer simulados, acompanhar o plano de estudos e priorizar a revisão com base nos erros. O projeto inclui trilhas para três certificações AWS.

| Trilha | Código | Diagnóstico |
| --- | --- | --- |
| Fundamentos AWS | CLF-C02 | 15 questões em 30 minutos |
| Developer Associate | DVA-C03 | 23 questões em 45 minutos |
| Solutions Architect Associate | SAA-C03 | 23 questões em 45 minutos |

## Como usar

1. Baixe ou clone este repositório e abra `exam.html` no navegador. Mantenha as pastas `exams/` e `assets/` junto ao HTML.
2. Clique em **Plano de estudos e progresso**, selecione uma trilha e abra seu diagnóstico.
3. Depois da entrega, consulte os acertos por domínio e as explicações das questões. Volte ao plano para ver os tópicos em **Prioridades de revisão**, ordenados pela quantidade de erros do diagnóstico mais recente.
4. Marque os tópicos concluídos no checklist para acompanhar o progresso da trilha.

O histórico e o progresso são gravados no navegador, por perfil. Em **Opções → Backup**, você pode exportar e restaurar esses dados.

## Desenvolvimento

Com Node.js e npm instalados, execute os comandos na raiz do projeto.

```sh
npm ci
npm run build
npm run validate
npm test
```

- `src/` contém o HTML, os estilos e o JavaScript do aplicativo.
- `exams/` contém os simulados em arquivos `.exam`.
- `assets/` contém as imagens do projeto e dos simulados.
- `npm run build` atualiza o HTML, o catálogo de simulados e o service worker.
- `npm run pack` gera em `dist/` o pacote para hospedagem estática.

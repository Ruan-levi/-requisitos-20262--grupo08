# Pitch final — Sprint 3 / M3 (Grupo 08)

**Projeto:** internacionaliza. — Portal de Internacionalização (protótipo acadêmico independente, inspirado na DRI/Unifor).  
**Sprint 3:** 24 a 30/11/2026 · **Apresentação:** 01/12/2026 · **Duração:** 8–10 minutos.  
**Repositório:** https://github.com/Ruan-levi/-requisitos-20262--grupo08  
**Protótipo:** https://ruan-levi.github.io/-requisitos-20262--grupo08/  
**Template de referência:** https://github.com/marcelobezerra-dotcom/requisitos-projeto-feira-livre-2026-01

## Critérios da atividade e evidências

| Item exigido | Evidência |
|---|---|
| Problema | Informações, regras, documentos, prazos e páginas institucionais dispersas; estudante tem dificuldade de compreender o processo |
| Público | Estudantes, docentes, estudantes internacionais e atendimento/gestão DRI |
| Solução | Central explicativa com busca, orientação contextual e acesso às fontes específicas |
| Funcionalidades | Programas, catálogo de 16 instituições em 11 países, filtros, dossiês, guias, checklists e jornada |
| Protótipo | https://ruan-levi.github.io/-requisitos-20262--grupo08/ |
| Benefícios | Mais clareza, autonomia no planejamento, acesso organizado à informação, menor confusão entre convênios e vagas |
| Gestão ágil | https://github.com/Ruan-levi/-requisitos-20262--grupo08/issues e /milestones |
| Entrega | PDF do pitch + URL GitHub; envio no AVA depende de comprovação externa |

## Apresentação — roteiro de 9 minutos

1. **Abertura / problema (0:00–1:05):** dispersão de informação, confusão entre convênio e vaga, documentos e etapas.
2. **Público e objetivos (1:05–1:55):** estudantes, docentes e internacionais; DRI como fonte oficial, nunca substituída.
3. **Solução e diferencial (1:55–2:55):** informação dentro do portal, depois saída contextual aos sites oficiais.
4. **Funcionalidades (2:55–3:50):** programas, destinos, documentos, jornada, tradução e tema.
5. **Demonstração ao vivo (3:50–6:20):** catálogo → Espanha → Salamanca → roteiro; dupla titulação → documentação → jornada. Se houver tempo, criar conta fictícia e mostrar perfil detectado automaticamente; o login demonstrativo utiliza somente contas fictícias locais.
6. **Evolução por sprint + GitHub (6:20–7:55):** M1 (visão/elicitação/RF-RNF/UML), M2 (SRS formal/matriz/wireframes/protótipo/CI), M3 (refinamento, auditoria, pitch). Abrir issues e milestones, reconhecer pendências reais.
7. **Impactos e limites / encerramento (7:55–9:00):** clareza e autonomia; não há inscrições, vagas em tempo real, homologação ou autenticação institucional real.

## Evidências e status sem exageros

- **Implementado / demonstrável:** aplicação estática, SPA, conteúdo interno, filtros, destinos, roteiros, checklists informativos, preferências locais.
- **Demonstração M3:** cadastro aluno/docente/gestor ilustrativo, login automático por perfil, favoritos e checklist locais, painéis pessoais, simulação editorial do gestor (somente navegador). Não há autorização, conta ou publicação institucional real.
- **Decisão de escopo (02/12):** o protótipo passa a demonstrar login fictício por e-mail/senha e aba Comunicação com atendimento por destinatário, sem tecnologia remota de autenticação.
- **Sem evidência suficiente:** entrevista real (#3), submissão AVA (#10), validação visual cross-browser (#13/#16), conferência integral de links (#14), GitHub Project (#17).
- **Controles de qualidade:** testes de código em `prototipo/tests`, GitHub Actions; execução atual deve ser conferida antes da banca.
- **Atenção às sprints:** criação tardia de artefatos complementares deve ser apresentada como refinamento posterior, nunca retroativamente.
- **Papel do protótipo:** demonstração acadêmica, não plataforma oficial da Unifor/DRI.

## Checklist do grupo

- [x] Material do pitch estruturado segundo todos os seis itens do enunciado.
- [x] Issues #33–#36 organizadas: #33 (slides) e #36 (cadastro demonstrativo) concluídas; #34 (apresentação) e #35 (entrega) aguardam evidências externas.
- [x] Milestone M3 (#3) criada e issues #33–#35 vinculadas (verificação por issue #33); issue #36 acrescentada para a melhoria de login.
- [x] CI e publicação do protótipo aprovadas: [CI](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46320204993) e [GitHub Pages](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46320204966).
- [x] Fluxo público e demonstração em desktop e celular testados automaticamente em Chromium: [teste com seis capturas](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921815). Avaliação visual humana adicional ainda pode ser realizada.
- [ ] Ensaiar por 8 a 10 minutos, distribuindo falas entre os três integrantes.
- [ ] Entregar PDF no AVA e registrar evidência do envio.

## Auditoria consolidada P1–P2–M3 (29/11/2026)

**Verificação:** leitura de visão, stakeholders, elicitação, RF/RNF, regras, backlog, SRS IEEE 830, matriz de consistência, diagramas, HTML/JS do protótipo, testes e issues. Esta auditoria é documental e automatizada; não substitui entrevistas, homologação DRI nem teste de usuários em navegadores diferentes.

| Entrega | Evidência disponível | Limitações que permanecem |
|---|---|---|
| P1/M1 — visão e stakeholders | `Requisitos/Elicitacao/01-documento-de-visao.md`, `02-stakeholders.md` | Necessidades são hipóteses acadêmicas ainda não validadas empiricamente |
| P1/M1 — entrevistas | Roteiros e achados documentais em `03-roteiros-e-resultados.md`; entrevista de persona **simulada** em `04-persona-e-entrevista-simulada.md` | **#3 aberta:** faltam entrevistas reais e revisão por evidências; não inventar participantes |
| P1/M1 — requisitos, regras, backlog | RF/RNF, RN, US01–US12 e prioridades MoSCoW em `Requisitos/Especificacao` | Regras de gestão/editoria são propositivas, não aprovadas pela DRI |
| P1/M1 — UML | `diagrams/01-casos-de-uso`, `02-componentes` e `03-implantacao`, arquivos PlantUML + SVG | Alguns componentes da versão conceitual não estão implantados; consultar correção P2 |
| P2/M2 — SRS IEEE 830 | `06-SRS-IEEE830-P2.md` com RF01–RF14, RNF01–RNF09 e UC01–UC09 | Deve-se distinguir requisito especificado de software implementado |
| P2/M2 — consistência | `07-matriz-consistencia-P2.md` relaciona RF, UC, regras, UML, wireframes e telas; UML revisada em `*-P2` | Cobertura de tela parcial para alguns RF; governança depende de backend |
| P2/M2 — prototipação | 25 wireframes SVG e galeria; protótipo HTML/CSS/JS em GitHub Pages | Revisão visual cross-browser, acessibilidade e links externos em #13/#14/#16 |
| M3 — login demonstrativo | `prototipo/demo-auth.js` e `auth-ui.js`; usuário aluno/docente/gestor ilustrativo, favoritos, checklist e login que identifica perfil | Não é login institucional nem autorização real; não usar dados pessoais; #36 foi concluída como implementação, e #37 cobre o fluxo pós-feedback |
| M3 — pitch | Roteiro de 9 minutos, PDF/PPTX preparados no chat, issues #33–#36 e Milestone M3 (#3) | PDF do chat precisa ser enviado no AVA; não há comprovação de ensaio, entrega ou publicação PDF dentro do GitHub |

### Rastreabilidade a apresentar em sala

- **Necessidade documental AD01 (localizar orientações)** → RF02 → UC02 → casos de uso e busca/filtros → catálogo navegável.
- **Necessidade documental AD02 (entender procedimentos)** → RF04–RF05 → UC de consulta → programas, documentos, Salamanca e links contextuais.
- **Necessidade documental AD03 (governança)** → RF09–RF14 → UC editoriais → wireframes de login/gestão e demonstração M3; **autorização no servidor ainda não implementada**.
- **Público original:** estudantes, docentes, estudantes internacionais, visitantes e responsáveis institucionais, com acesso público livre.

### Verificação do GitHub

- Professor `marcelobezerra-dotcom`: permissão **write** confirmada por consulta ao GitHub em 29/11/2026. Manter evidência da permissão e do convite.
- M1 e M2 preservadas; M3 criada (número 3), e issues #33–#36 são acompanhadas sem fechar tarefas que exigem evidência externa.
- [CI aprovada](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46280917345) e [publicação Pages concluída](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46280917371) para revisão de 29/11, incluindo 76 testes de projeto.
- **Nomenclatura:** o repositório atual possui hífen inicial (`-requisitos-20262--grupo08`), diferente do formato nominal solicitado (`requisitos-20262--grupoX`). Renomear pode afetar o link do Pages e entregas já compartilhadas; não executar sem atualizar links e testar redirecionamentos.
- **AVA:** ainda não existe prova de submissão de P1/P2/M3, operação feita fora deste repositório.

### Segurança do modo de demonstração

**As contas pré-definidas possuem senhas fictícias publicadas no código e não representam segurança.** Contas adicionais de demonstração utilizam PBKDF2 com sal no armazenamento local, mas isso **também não garante autenticação segura**. Dados são editáveis por quem controla o navegador, podem ser apagados ao limpar o armazenamento e não sincronizam entre dispositivos. A área editorial de gestor é ilustrativa; nenhum serviço remoto ou concessão de acesso institucional é criado no modo local.

## Conferência para a avaliação GitHub — 30/11/2026

- **Professor:** permissão `write` para `marcelobezerra-dotcom` confirmada pela API do GitHub em 30/11/2026. A imagem de convite pendente da P1 é histórica; ver [registro atualizado](../evidencias/registro-convite-professor.md).
- **Entregáveis versionados:** visão/stakeholders/roteiro/RF-RNF/regras/backlog da P1, SRS IEEE 830 e matriz da P2, UML PlantUML e SVG, 25 wireframes, protótipo navegável, roteiro de pitch M3.
- **Ponto de atenção:** a versão **PDF final dos slides**, preparada fora do repositório, **ainda não está versionada no GitHub**. Para cumprir a versão PDF da disciplina, enviar o arquivo `Pitch_Internacionaliza_Grupo08_M3_Design_Profissional.pdf` pela opção **Add file → Upload files** em uma pasta `Apresentacao/`, registrar commit `docs(M3): versionar PDF do pitch final` e conferir a visualização. Não há comprovante de envio no AVA.
- **Nome do repositório:** `-requisitos-20262--grupo08` diverge do padrão `requisitos-20262--grupo08` por um hífen inicial extra. Uma renomeação exige atualização de links e conferência de GitHub Pages; não foi realizada automaticamente para preservar a apresentação em 01/12.
- **GitHub Projects/Kanban:** ainda não comprovado; issue #17 permanece aberta. As milestones e issues, por outro lado, estão versionadas/registradas no próprio GitHub.
- **Organização das issues:** histórias previstas na [lista do LAPIS](https://github.com/marcelobezerra-dotcom/Lapis-unifor) estão contempladas por assuntos, mas foram agrupadas em issues mais abrangentes. Não foram criadas duplicatas artificiais.

## Atualização pós-feedback docente — versão operacional em 02/12/2026

O roteiro acima descreve a **apresentação de 01/12**, mantendo a cronologia das sprints. Após o feedback, foi incorporado ao protótipo o caso de uso de **comunicação direcionada por destinatário**: o aluno escolhe Docente ou Gestor, a mensagem é vista na caixa correta, o destinatário responde e o aluno acompanha. O login fictício usa e-mail/senha e redireciona ao portal inicial, sem retirar a navegação pública. As candidaturas, pareceres e publicações permanecem simulações no mesmo navegador.

- [Extensão UC10–UC21](../Requisitos/Especificacao/08-extensao-P3-cadastro-perfis.md) · [Matriz atual RF × UC × tela × teste](../Requisitos/Especificacao/09-matriz-rastreabilidade-prototipo-atual.md).
- [Diagrama dos casos de uso demonstrados](../diagrams/04-casos-de-uso-demonstracao.svg).
- [CI pós-feedback](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921513) · [Chromium com seis capturas](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921815) · [GitHub Pages](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921401).
- A nova revisão de limpeza e rastreabilidade deve ser confirmada com **novas execuções**, sem presumir que o teste de um commit anterior valida mudanças posteriores.

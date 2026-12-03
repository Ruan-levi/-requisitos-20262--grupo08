# Matriz de rastreabilidade — protótipo demonstrativo atual

**Grupo 08 · 02/12/2026 · Complemento de implementação à SRS P2.**

Esta matriz liga os requisitos **RF15-D–RF35-D** aos casos de uso do protótipo estático, telas, scripts e testes. **A SRS P2 e seus UML são baselines históricos**: o que foi proposto naquela entrega não deve ser automaticamente contado como funcionalidade implantada.

## 1. Da especificação à evidência

| Requisito | Caso(s) | Ator(es) | Tela/rota | Código responsável | Evidência automática | Situação |
|---|---|---|---|---|---|---|
| RF15-D Cadastro fictício | UC10, UC14 | Aluno/Docente/Gestor | `conta.html` | `auth-ui.js`, `demo-auth.js` | `demo-auth.test.cjs` | Demonstrado localmente |
| RF16-D Login/logout e retorno ao portal | UC11 | Três perfis | `conta.html` → `index.html#inicio` | `auth-ui.js`, `demo-auth.js`, `portal-communication.js` | `browser-qa.cjs`, `demo-auth.test.cjs` | Demonstrado localmente |
| RF17-D Favoritos individuais | UC12 | Aluno | Minha conta | `auth-ui.js`, `demo-auth.js` | `demo-auth.test.cjs` | Demonstrado localmente |
| RF18-D Checklist local | UC13 | Aluno | Minha conta | `auth-ui.js`, `demo-auth.js` | `demo-auth.test.cjs` | Demonstrado localmente |
| RF19-D Orientação/parecer docente | UC16, UC20 | Docente | `#/docentes`, `#/comunicacao` | `experience.js`, `portal-communication.js`, `demo-workflow.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Demonstrado localmente |
| RF20-D Comunicados simulados | UC15 | Gestor | Minha conta → `publicacoes.html` | `auth-ui.js`, `demo-auth.js`, `publicacoes.js` | `demo-auth.test.cjs`, `browser-qa.cjs` | Demonstrado localmente |
| RF21-D Três credenciais fictícias | UC11 | Três perfis | `conta.html` | `demo-auth.js`, `auth-ui.js` | `demo-auth.test.cjs`, `browser-qa.cjs` | Demonstrado localmente |
| RF22-D Encaminhar ao destinatário | UC17 | Aluno | `#/comunicacao` | `demo-workflow.js`, `portal-communication.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Demonstrado localmente |
| RF23-D Responder/acompanhamento | UC18, UC21 | Aluno/Docente/Gestor | `#/comunicacao` | `demo-workflow.js`, `portal-communication.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Demonstrado localmente |
| RF24-D Interesse fictício de candidatura | UC19, UC20, UC21 | Aluno/Docente/Gestor | `#/meu-intercambio` | `demo-workflow.js`, `portal-student-space.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Demonstrado localmente |
| RF25-D Funcionalidades distintas por perfil | UC11, UC17–UC21 | Todos | Portal e área Comunicação | `demo-auth.js`, `demo-workflow.js`, `portal-communication.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Demonstrado na interface; **não é autorização real** |
| RF26-D Planejamento pessoal | UC22 | Aluno | `#/meu-intercambio` | `portal-student-space.js`, `portal-student-plan.js`, `portal-role-dashboard.js` | `roles-administration.test.cjs`, `browser-qa.cjs` | Tarefas e prazos individuais no navegador |
| RF27-D Triagem de dúvidas | UC23 | Docente | `#/area-docente`, `#/comunicacao` | `demo-workflow.js`, `portal-communication.js`, `portal-faculty-space.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Somente mensagens endereçadas ao docente |
| RF28-D CRUD de referências | UC24 | Gestor | `#/administracao`, `#/destinos`, `#/universidades` | `portal-agreements.js`, `portal-administration.js`, `experience.js` | `roles-administration.test.cjs`, `browser-qa.cjs` | Inclusões/edições/exclusões fictícias |
| RF29-D Ocultar e restaurar | UC25 | Gestor | `#/administracao` | `portal-agreements.js`, `experience.js` | `roles-administration.test.cjs`, `browser-qa.cjs` | Catálogo-base preservado |
| RF30-D CRUD editorial | UC26 | Gestor | `conta.html`, `publicacoes.html` | `demo-auth.js`, `auth-ui.js` | `demo-auth.test.cjs`, `browser-qa.cjs` | Comunicados, avisos de edital e orientações fictícios |
| RF31-D Meu Intercâmbio | UC27 | Aluno | `#/meu-intercambio` | `portal-student-space.js`, `demo-auth.js`, `portal-student-plan.js` | `profile-areas.test.cjs`, `browser-qa.cjs` | Favoritos, comparação e interesses pessoais |
| RF32-D Mensagens organizadas | UC28 | Aluno/Docente/Gestor | `#/comunicacao` | `portal-communication.js`, `demo-workflow.js` | `demo-workflow.test.cjs`, `browser-qa.cjs` | Caixa por destinatário, pesquisa e filtros |
| RF33-D Orientação docente | UC29 | Docente | `#/area-docente` | `portal-faculty-space.js`, `portal-academic-drafts.js`, `portal-academic-draft-ui.js` | `profile-areas.test.cjs`, `browser-qa.cjs` | Demandas e sugestões acadêmicas locais |
| RF34-D Revisão editorial | UC30 | Gestor | `#/administracao`, `conta.html` | `portal-academic-draft-ui.js`, `portal-administration.js`, `demo-auth.js` | `profile-areas.test.cjs`, `browser-qa.cjs` | Sugestão vira rascunho; publicação é separada |
| RF35-D Atalhos contextuais | UC31 | Todos | Início e `conta.html` | `portal-profile-home.js`, `experience.js`, `auth-ui.js` | `profile-areas.test.cjs`, `browser-qa.cjs` | Formulário sem credenciais expostas e home preservada |

**Ampliação:** RF26-D–RF35-D documentam planejamento individual, orientação docente e gestão fictícia de convênios e comunicados. Os programas, documentos e passo a passo públicos permanecem preservados.

**Escopo público:** RF01–RF07 da SRS P2 permanecem representados por rotas, orientações, universidades, documentos e filtros. Seus detalhes e aceites históricos estão na [matriz P2](07-matriz-consistencia-P2.md). A implementação de autenticação institucional, backend, administração de contas de terceiros, sinalização automatizada de conteúdos e auditoria de mudanças **não integra o protótipo**.

## 2. Regras de encaminhamento do atendimento

| Ação | Visitante | Aluno | Docente | Gestor |
|---|---|---|---|---|
| Consultar área pública | Sim | Sim | Sim | Sim |
| Abrir Comunicação com histórico | Não | Próprio | Mensagens recebidas | Mensagens recebidas |
| Criar dúvida e escolher destinatário | Não | Sim | Não | Não |
| Responder dúvida direcionada ao docente | Não | Na própria conversa | Sim | Não |
| Responder dúvida direcionada ao gestor | Não | Na própria conversa | Não | Sim |
| Modificar situação do atendimento | Não | Não | Não | Sim, quando destinado ao gestor |
| Registrar interesse fictício | Não | Sim | Não | Não |
| Registrar parecer orientativo | Não | Não | Sim | Não |
| Atualizar situação da candidatura | Não | Não | Não | Sim |
| Criar/publicar comunicado fictício | Não | Não | Não | Sim |

**Limite de segurança:** a tabela descreve o comportamento do código cliente; qualquer pessoa pode manipular `localStorage` e as credenciais fictícias são públicas. Acessos e mensagens não constituem canal institucional.

## 3. Fluxos negativos que precisam funcionar

1. Visitante navega normalmente, mas `#/comunicacao` solicita entrar no modo de demonstração.
2. Docente não recebe conversa endereçada ao gestor, **mesmo quando o assunto é acadêmico**.
3. Gestor não recebe conversa endereçada ao docente, **mesmo quando o assunto é documentação**.
4. Aluno não muda o estado da própria candidatura nem redige parecer de docente.
5. Docente não altera o estado de candidatura e não publica comunicados.
6. Logout impede o uso da aba Comunicação até um novo login fictício; as conversas persistem naquele navegador.
7. Texto de usuário com marcação HTML é exibido como texto (não interpretado como código).
8. O front-end não envia requisições a serviços de autenticação, banco ou mensagens externos.

## 4. Visualização e histórico

- [Diagrama de casos de uso demonstrativos — fonte PlantUML](../../diagrams/04-casos-de-uso-demonstracao.puml) e [SVG](../../diagrams/04-casos-de-uso-demonstracao.svg).
- [SRS P2](06-SRS-IEEE830-P2.md), [UML P2](../../diagrams/README.md) e [25 wireframes originais](../../prototipo/wireframes/README.md) permanecem como histórico acadêmico.
- [Extensão da especificação atual](08-extensao-P3-cadastro-perfis.md) é a referência para demonstrar as funções acrescentadas após o feedback do professor.

## 5. Status de validação

Última execução aprovada antes desta revisão: [CI](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921513), [Chromium com seis capturas](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921815) e [GitHub Pages](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions/runs/46985921401). A revisão atual requer nova execução após as mudanças; resultados anteriores **não** comprovam automaticamente commits posteriores.

Pendente de avaliação presencial: acessibilidade por tecnologia assistiva, tradução completa da nova área Comunicação e teste em navegadores/dispositivos adicionais.

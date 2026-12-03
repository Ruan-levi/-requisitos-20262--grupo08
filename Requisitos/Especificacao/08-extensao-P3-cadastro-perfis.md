# Extensão de requisitos — versão demonstrativa por perfis (02/12/2026)

**Grupo 08 · Pós-feedback docente · Versão funcional 3.1**  
Complementa a [SRS IEEE 830 da P2](06-SRS-IEEE830-P2.md), que foi entregue como **baseline histórico**. Este documento descreve **somente o comportamento implementado** no portal atual. Não altera retrospectivamente a SRS, os diagramas nem os wireframes das sprints anteriores.

## 1. Escopo efetivamente demonstrável

O Internacionaliza é um **protótipo acadêmico independente**, publicado como site estático no GitHub Pages. Não há serviço de autenticação institucional, API, banco de dados remoto, tramitação de inscrição, contato efetivo com a DRI ou gestão oficial de editais. As três contas de exemplo, senhas e nomes são **fictícios**, públicos no código da aplicação. Os dados de conversas e candidaturas são locais ao navegador, compartilhados entre as contas da demonstração naquele dispositivo. Não utilizar dados pessoais.

A página inicial e as rotas públicas de consulta continuam acessíveis **sem login**. O botão do canto superior direito leva ao formulário de **e-mail e senha**; após autenticar uma conta fictícia, o usuário volta à página inicial, visualiza seu perfil no cabeçalho e pode abrir **Comunicação**.

## 2. Personas e permissões da interface demonstrativa

| Ator | Sem login | Com login fictício | Restrição |
|---|---|---|---|
| Visitante | Programas, universidades, destinos, documentos, jornada, fontes, notícias e contatos | — | Aba Comunicação não é apresentada no menu; acessar a rota diretamente solicita login |
| Aluno | Todas as consultas públicas | Escolhe **Docente** ou **Gestor** como destinatário; envia mensagens; lê e responde conversas próprias; registra interesse de candidatura e acompanha histórico; guarda favoritos e checklist na conta local | Não responde em caixa de terceiros, não atribui parecer nem altera status de candidaturas |
| Docente | Todas as consultas públicas | Lê e responde **somente** mensagens encaminhadas ao docente; registra parecer orientativo em candidatura ilustrativa | Não recebe mensagens destinadas ao gestor e não altera situação da candidatura |
| Gestor | Todas as consultas públicas | Lê e responde **somente** mensagens encaminhadas ao gestor; altera situação dos atendimentos e candidaturas; cria/revisa/publica comunicados fictícios na área Minha conta | Não recebe mensagens destinadas ao docente; não realiza aprovação institucional |

**Importante:** o controle de perfil é exclusivamente uma **simulação de front-end**, não mecanismo de segurança ou autorização real. A edição manual de `localStorage` pode alterar os dados.

## 3. Acesso demonstrativo (revisão de interface)

Os três perfis continuam predefinidos no JavaScript para demonstração, mas **não há mais uma tabela de e-mails e senhas na página de login**. A tela oferece formulário de cadastro/login e, em uma seção recolhida, botões de preenchimento para Aluno, Docente e Gestor. O login redireciona à página inicial e apresenta atalhos específicos. Credenciais de exemplo permanecem públicas no código estático; não utilizar dados pessoais.

## 4. Requisitos funcionais adicionais demonstrados

| ID | Exigência | Aceite na implementação |
|---|---|---|
| RF15-D | Cadastrar conta fictícia com perfil | Selecionar Aluno, Docente ou Gestor, informar nome/e-mail/senha de teste e receber sessão local |
| RF16-D | Entrar e sair por e-mail e senha | Perfil reconhecido sem seleção redundante no login; retorno à página inicial; opção **Sair** |
| RF17-D | Salvar favoritos | Destino adicionado/removido da lista do aluno, isolado pelo identificador local da conta |
| RF18-D | Manter checklist | Marcação persiste no mesmo navegador para a respectiva conta |
| RF19-D | Demonstrar espaço do docente | Docente vê mensagens que lhe foram encaminhadas e pode redigir parecer |
| RF20-D | Publicar comunicado fictício | Gestor cria rascunho/revisão/publicado na área pessoal; a página `publicacoes.html` exibe apenas os **publicados** daquele navegador |
| RF21-D | Oferecer contas predefinidas de teste | Três perfis ilustrativos disponíveis no formulário, com e-mail e senha fictícios |
| RF22-D | Encaminhar mensagem ao destinatário escolhido | Aluno escolhe **Docente** ou **Gestor** e um assunto; somente a caixa de atendimento escolhida recebe a mensagem |
| RF23-D | Responder e acompanhar histórico | Destinatário registra resposta; aluno lê no mesmo diálogo após autenticar novamente no mesmo navegador |
| RF24-D | Registrar interesse de candidatura | Aluno salva manifestação fictícia com modalidade, destino e objetivo; docente registra parecer; gestor atualiza andamento |
| RF25-D | Diferenciar gerenciamento por perfil | Gestor altera status; docente não altera status; visitante não vê conteúdo privado sem login demonstrativo |

As funções de cadastro, favoritos, checklist, edição editorial e comunicação devem ser interpretadas como **simulações de uso**, não sistemas de produção.

## 5. Casos de uso UC10–UC21: estado atual

| Caso | Ator | Fluxo principal | Implementação |
|---|---|---|---|
| UC10 — Cadastrar conta fictícia | Aluno/Docente/Gestor | Abrir Entrar/Cadastrar → Criar conta → escolher perfil → preencher dados fictícios → cadastrar → voltar ao portal | `conta.html`, `auth-ui.js`, `demo-auth.js` |
| UC11 — Entrar e sair | Todos os perfis | Digitar e-mail/senha → Entrar → voltar ao início → perfil no cabeçalho → Sair para trocar conta | `demo-auth.js`, `auth-ui.js`, `portal-communication.js` |
| UC12 — Favoritar instituição | Aluno | Abrir Minha conta → selecionar destino → favoritar → visualizar/remover | `auth-ui.js`, `demo-auth.js` |
| UC13 — Checklist pessoal | Aluno | Abrir Minha conta → marcar etapas → atualizar e reabrir a conta | `auth-ui.js`, `demo-auth.js` |
| UC14 — Selecionar perfil no cadastro | Todos | Selecionar uma das três opções no **registro**, nunca no login; permissões são simuladas conforme a conta | `conta.html`, `demo-auth.js` |
| UC15 — Criar e publicar comunicado fictício | Gestor | Minha conta → criar/revisar → publicar → conferir em Comunicados no mesmo navegador | `auth-ui.js`, `publicacoes.js` |
| UC16 — Consultar orientações docentes | Docente | Navegar em Docentes, programas e fontes públicas | `experience.js`, `app.js` |
| UC17 — Abrir dúvida | Aluno | Login → Comunicação → selecionar Docente/Gestor → assunto/título/mensagem → enviar | `portal-communication.js`, `demo-workflow.js` |
| UC18 — Responder à dúvida | Docente/Gestor destinatário | Login com conta destinatária → Comunicação → localizar mensagem recebida → responder | `portal-communication.js`, `demo-workflow.js` |
| UC19 — Manifestar interesse de candidatura | Aluno | Meu Intercâmbio → selecionar modalidade/destino → justificar interesse fictício → registrar | `portal-student-space.js`, `demo-workflow.js` |
| UC20 — Registrar parecer orientativo | Docente | Comunicação → localizar candidatura → redigir parecer → salvar | `portal-communication.js`, `demo-workflow.js` |
| UC21 — Atualizar situação e acompanhar | Gestor/Aluno | Gestor altera situação de atendimento/candidatura → aluno acessa a mesma conversa/histórico após novo login | `portal-communication.js`, `demo-workflow.js` |

Os casos de uso UC01–UC09 descritos na SRS P2 são um retrato acadêmico de etapa anterior. Algumas funcionalidades editoriais naquele documento eram apenas propostas; para o status atual utilizar esta extensão e a [matriz de rastreabilidade atual](09-matriz-rastreabilidade-prototipo-atual.md).

## 6. Requisitos não funcionais relevantes

- **RNF-D01 · Transparência:** cada tela de comunicação e candidatura deve sinalizar que não envia dados nem realiza atendimento institucional.
- **RNF-D02 · Responsividade:** a aba Comunicação deve funcionar em desktop e celular sem rolagem horizontal indevida.
- **RNF-D03 · Navegação:** login deve redirecionar à página inicial; visitante mantém acesso ao portal; aba Comunicação não deve aparecer como área privada ativa ao visitante.
- **RNF-D04 · Privacidade demonstrativa:** dados fictícios apenas; conversas armazenadas exclusivamente no navegador, visíveis a quem utilizar aquele dispositivo.
- **RNF-D05 · Representação segura do texto:** mensagens e históricos fornecidos no formulário devem ser renderizados com `textContent`, sem executar HTML inserido por usuário.
- **RNF-D06 · Idiomas e acessibilidade:** PT/EN/ES em elementos públicos; o conteúdo novo da Comunicação é predominantemente PT-BR e ainda precisa de tradução completa e auditoria manual de acessibilidade.

## 7. Fluxo para avaliação

1. Visitante consulta o portal; abre **Entrar / Cadastrar** e faz login como `aluno@demo.com`.
2. Volta ao portal principal; abre **Comunicação**; escolhe **Docente** e envia dúvida acadêmica.
3. Sai, entra como `docente@demo.com`, abre Comunicação e responde. Não vê mensagens dirigidas ao gestor.
4. Sai, entra como aluno e visualiza a resposta no histórico.
5. Envia outra mensagem escolhendo **Gestor**; faz login como gestor e responde. Não vê mensagens dirigidas ao docente.
6. Opcional: aluno registra candidatura de exemplo; docente registra parecer; gestor altera situação; aluno acompanha.
7. Opcional: gestor publica comunicado fictício pela área **Minha conta** e acessa **Comunicados**.

## 8. Limitações conhecidas e validade

A simulação **não é uma autenticação segura**, e cada usuário fictício pode ser representado por qualquer pessoa que conheça a senha pública. O navegador permite leitura e modificação dos dados locais. Não há sincronização entre dispositivos, confirmação institucional de vínculo docente/gestor, banco de dados, controle de sessão remoto, protocolo de atendimento ou envio real de candidatura. Os testes automatizados cobrem os principais fluxos no Chromium; a validação humana, leitores de tela e acesso por mais navegadores permanece desejável.

## 9. Ampliação por perfil — gestão e planejamento (feedback adicional de 02/12/2026)

A estrutura pública do Internacionaliza não foi removida: **visitantes, alunos, docentes e gestores continuam consultando programas, universidades, documentos, orientações e o passo a passo de intercâmbio**. Os recursos abaixo são apenas um complemento por perfil, demonstrado no navegador.

| Perfil | Finalidade | Diferenciais implementados | Limite |
|---|---|---|---|
| **Visitante** | Conhecer a internacionalização e consultar referências | Pesquisa e filtros, informações de cursos, documentação, jornada e contatos oficiais | Não pode enviar mensagens ou acessar áreas pessoais |
| **Aluno** | Preparar e acompanhar a própria mobilidade | Comunicação com docente ou gestor, acompanhamento de respostas/candidatura fictícia, favoritos, checklist da conta e **planejamento individual com tarefas, prazos e progresso** | Não edita universidades, convênios, comunicados ou situações de candidatura |
| **Docente** | Orientar estudantes e acompanhar dúvidas acadêmicas | **Painel de atendimentos recebidos**, resumo de demandas, respostas e andamento das mensagens destinadas ao docente, pareceres acadêmicos ilustrativos, consulta às orientações docentes | Não altera convênios, comunicados nem status de candidatura |
| **Gestor** | Administrar conteúdo e demandas institucionais de forma ilustrativa | **Administração de convênios e universidades**: cadastrar, editar, ocultar, restaurar; acesso à gestão das dúvidas recebidas e candidaturas; criação, edição, publicação e exclusão de comunicados fictícios | As mudanças ocorrem apenas no navegador e não afetam o cadastro oficial nem o código-base |

### Novos requisitos e casos de uso vinculados

| Código | Caso de uso | Ator | Implementação |
|---|---|---|---|
| **RF26-D / UC22** | Criar tarefas individuais, marcar etapas, informar prazos e acompanhar progresso do planejamento pessoal | Aluno | `portal-student-plan.js`, `portal-role-dashboard.js` |
| **RF27-D / UC23** | Triar atendimentos encaminhados ao docente, responder alunos diferentes e acompanhar situações recebidas | Docente | `demo-workflow.js`, `portal-communication.js`, `portal-role-dashboard.js` |
| **RF28-D / UC24** | Cadastrar, editar e excluir referências fictícias de universidades/convênios, com campo de nome, país, cidade, área, resumo, fonte e passos | Gestor | `portal-agreements.js`, `portal-administration.js`, `experience.js` |
| **RF29-D / UC25** | Ocultar, restaurar e redefinir simulações sobre registros originais, preservando o catálogo de referência da disciplina | Gestor | `portal-agreements.js`, `portal-administration.js` |
| **RF30-D / UC26** | Editar texto e fonte ou excluir comunicado fictício previamente criado, além de controlar seu status | Gestor | `demo-auth.js`, `auth-ui.js`, `publicacoes.js` |

### Regras de consistência

- **Não alterar o catálogo original**: as referências-base continuam no JavaScript. O gestor salva apenas uma camada de alterações em `localStorage`; **Excluir** remove inclusão fictícia e **Ocultar** torna um registro-base invisível apenas neste navegador. **Restaurar** recupera o original.
- A pesquisa do catálogo, os filtros, as telas de detalhes e o catálogo de universidades refletem as alterações fictícias **sem remover documentos, programas, orientações ou passos originais do código**.
- Registros alterados aparecem identificados como **demonstrativos e não oficiais**. Links fornecidos pelo gestor são apenas endereços de referência; sua existência não confirma convênio vigente.
- O planejamento pessoal é separado por identificador local de conta; o docente e o gestor não podem alterar tarefas do aluno por meio da interface.
- A caixa do docente recebe mensagens de alunos diferentes quando endereçadas ao perfil docente, mas não recebe mensagens encaminhadas à gestão. O gestor visualiza apenas a caixa destinada à gestão.
- **Nenhum direito é concedido de verdade**: o controle de papel ocorre no front-end, as credenciais de exemplo são públicas e os dados locais podem ser manipulados por quem controla o navegador.

### Evidência e risco residual

Testes automatizados específicos estão em `prototipo/tests/roles-administration.test.cjs` e `prototipo/tests/demo-auth.test.cjs`. Os cenários Chromium estão em `prototipo/e2e/browser-qa.cjs`. A interface administrativa não substitui um CMS real; para uma operação institucional seriam necessários autenticação segura, revisão de conteúdo, persistência remota, autorização, auditoria, conformidade com LGPD e fluxo de aprovação.

## 10. Organização por perfis e melhoria de usabilidade (03/12/2026)

Esta revisão não altera a SRS histórica P1/P2, os programas ou o guia original das universidades. Acrescenta **áreas contextuais**, separa mensagens do planejamento e elimina informações de apresentação excessivas da página de login.

| Novo requisito | Ator | Casos demonstrados | Implementação |
|---|---|---|---|
| RF31-D — Meu Intercâmbio | Aluno | UC27: favoritar, comparar duas universidades, registrar interesse, acompanhar histórico e planejar tarefas/prazos | `portal-student-space.js`, `portal-role-dashboard.js`, `demo-auth.js`, `demo-workflow.js` |
| RF32-D — Caixa de mensagens organizada | Aluno/Docente/Gestor | UC28: pesquisar por estudante ou assunto, filtrar por estado, encaminhar ao destinatário e responder | `portal-communication.js`, `demo-workflow.js` |
| RF33-D — Área de orientação docente | Docente | UC29: pesquisar/filtrar demandas, consultar candidaturas e criar/editar sugestões acadêmicas fictícias | `portal-faculty-space.js`, `portal-academic-drafts.js`, `portal-academic-draft-ui.js` |
| RF34-D — Revisão acadêmica e editorial | Gestor | UC30: devolver orientação, ou convertê-la em rascunho editorial sem publicação automática; gerenciar tipos comunicado, aviso de edital e orientação | `portal-administration.js`, `portal-academic-draft-ui.js`, `demo-auth.js`, `auth-ui.js` |
| RF35-D — Navegação contextual | Todos | UC31: manter a home pública, mostrar cartões do perfil após login, ocultar funções inadequadas, oferecer preenchimento fictício recolhido | `portal-profile-home.js`, `experience.js`, `conta.html` |

**Limitações e segurança:** esta experiência continua inteiramente estática. O cliente valida formulários e restringe opções por perfil apenas para demonstrar cenários; não existe autorização real. As mensagens, propostas, comparações, rascunhos e interesses são **dados fictícios no mesmo navegador**. Avisos de edital publicados são **ilustrativos** e nunca substituem a informação oficial da DRI. A área pública de documentação, programas, universidades, processo e referências permanece acessível aos visitantes.

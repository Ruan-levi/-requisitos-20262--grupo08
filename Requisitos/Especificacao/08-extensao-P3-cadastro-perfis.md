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

## 3. Credenciais para demonstração

| Perfil | E-mail fictício | Senha fictícia |
|---|---|---|
| Aluno (Marina Almeida) | `aluno@demo.com` | `Aluno@12345` |
| Docente (Prof. Rafael Costa) | `docente@demo.com` | `Docente@12345` |
| Gestor (Equipe de Mobilidade — demonstração) | `gestor@demo.com` | `Gestor@12345` |

A tela de login apresenta as contas apenas para **preenchimento** do formulário. A entrada exige acionar **Entrar na minha conta**. O usuário também pode criar outras contas fictícias localmente pela aba **Criar conta**. Não utilizar e-mails/senhas verdadeiros. O logout encerra a sessão local, preservando dados de demonstração para a próxima conta, no mesmo navegador.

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
| UC19 — Manifestar interesse de candidatura | Aluno | Comunicação → selecionar modalidade/destino → justificar interesse fictício → registrar | `portal-communication.js`, `demo-workflow.js` |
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

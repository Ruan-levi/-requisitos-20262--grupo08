# Extensão de requisitos — Cadastro, autenticação e painel pessoal (P3)

**Grupo 08 · 26/11/2026 · Versão 3.0 proposta.** Complementa a [SRS IEEE 830 da P2](06-SRS-IEEE830-P2.md) sem reescrever entregas históricas. A implementação cliente está no GitHub; **não foi provisionado um projeto Nhost remoto** nesta sessão.

## 1. Requisitos funcionais novos e ampliados

| ID | Requisito | Critério de aceite | Implementação |
|---|---|---|---|
| RF09 (refinado) | Autenticar por e-mail/senha usando Nhost Auth | Login exige sessão válida emitida pelo serviço; sessão inválida não abre dados privados | Cliente REST implementado; requer Nhost |
| RF10 (refinado) | Gestor autorizado pode cadastrar orientação no banco | Só usuário com concessão `portal_admin_grants` e permissões Hasura pode inserir | Formulário + GraphQL + modelo Hasura |
| RF11–RF12 (refinados) | Gestor revisa, aprova e publica registros editoriais | Estados rascunho, revisão, publicado; API rejeita não gestor | Formulário/mutações; publicação em página de comunicados |
| RF14 (refinado) | Administrador atribui acesso de gestor sob autorização | Seleção pública de perfil **não** libera acesso; aprovação ocorre fora do navegador por operação privilegiada | Tabela de concessão; painel de concessões ainda futuro |
| **RF15** | Cadastro com aluno, docente e solicitação de administrador | Três opções visíveis; administrador é solicitação sem privilégio | Tela implementada; requer Nhost |
| **RF16** | Perfil autenticado e encerramento de sessão | Perfil vem do banco; botão de logout revoga token | Cliente e interface implementados; requer Nhost |
| **RF17** | Salvar universidades favoritas por usuário | Usuário só acessa registros cujo `user_id` consta no JWT | Tabela, permissão e interface |
| **RF18** | Sincronizar checklist de preparação | Mudança persistida por usuário, com mensagem de sucesso/falha | Tabela, GraphQL e interface |
| **RF19** | Orientar docentes com espaço próprio | Conta docente tem área informativa; autodeclaração não concede privilégios editoriais | Interface implementada |
| **RF20** | Publicar comunicados complementares | Leitura pública apenas quando `status = publicado`; demais estados ocultos | Modelo Hasura e página de comunicados |

### Atores

**Visitante** — consulta conteúdos públicos, sem login.  
**Aluno** — pode criar conta, consultar destinos, salvar favoritos e checklist.  
**Docente** — pode criar conta e consultar área acadêmica, salvar favoritos e checklist. Perfil autodeclarado (não atestado institucionalmente).  
**Solicitante de gestor** — registra pedido de acesso, mas permanece no perfil comum até aprovação.  
**Administrador autorizado** — concedido manualmente no backend, acessa interface editorial. Seu privilégio não depende do campo escolhido no cadastro.

## 2. Casos de uso complementares

| Caso | Atores | Pré-condição | Fluxo principal | Exceção / garantia |
|---|---|---|---|---|
| **UC10 — Cadastrar conta** | Aluno, docente, solicitante de gestor | Nhost configurado e cadastro habilitado | Selecionar perfil, nome, email e senha → enviar ao Nhost → confirmar e-mail conforme configuração | Solicitação de gestor **não** recebe papel privilegiado |
| **UC11 — Entrar e sair** | Aluno, docente, gestor autorizado | Conta cadastrada | Informar e-mail/senha → autenticar no Nhost → consultar perfil no Hasura → exibir a área correspondente → sair | A aplicação não pede seleção redundante de perfil no login; permissões são determinadas no servidor |
| **UC12 — Salvar universidades** | Aluno, docente | Sessão válida | Selecionar destino → salvar → visualizar lista → remover | Hasura limita registros ao usuário autenticado |
| **UC13 — Manter checklist pessoal** | Aluno, docente | Sessão válida | Marcar etapa → enviar mutação → atualizar estado | Falha restaura marcação anterior; não divulga dados a terceiros |
| **UC14 — Solicitar gestor** | Usuário no cadastro | Nhost configurado | Selecionar administrador → registrar solicitação no campo metadata → responsável analisa no backend | Autorizar requer concessão explícita por canal privilegiado |
| **UC15 — Publicar comunicado** | Gestor aprovado | Concessão real no banco | Criar conteúdo com fonte HTTPS → salvar rascunho/revisão/publicado → listar em comunicados | Backend barra não gestores; público vê apenas publicado |
| **UC16 — Orientações para docentes** | Docente autenticado | Conta docente (autodeclarada) | Entrar → abrir área de mobilidade docente | Não representa confirmação de vínculo empregatício |

## 3. Segurança e não funcionais

- **RNF10:** nenhum admin-secret, service key, senha ou token fixo no GitHub Pages.
- **RNF11:** perfis privados por `user_id = X-Hasura-User-Id`, com regras configuradas no servidor Hasura.
- **RNF12:** privilégios administrativos só por concessão persistida em `portal_admin_grants`, **sem INSERT/UPDATE/DELETE pelo cliente**.
- **RNF13:** cadastro e autenticação exigem email verificado se configurado no Nhost; expiração de sessão e rotação de refresh token.
- **RNF14:** preservação da experiência pública; sem login obrigatório para consultar programas, universidades e documentos.
- **RNF15:** limitar dados coletados a nome, email e perfil solicitado. LGPD, política e governança precisam de validação antes de utilizar dados de usuários reais.

## 4. Mapa de artefatos

| Artefato | Local | Função |
|---|---|---|
| Interface de cadastro/login/perfis | `prototipo/conta.html`, `auth-ui.js`, `auth.css` | Três opções e área de usuário |
| Cliente REST Auth + GraphQL | `prototipo/auth-client.js` | Credenciais, sessão, favoritos, checklist, publicações |
| Configuração pública | `prototipo/auth-config.js` | Subdomínio e região do projeto Nhost (vazios por padrão) |
| Comunicados publicados | `prototipo/publicacoes.html`, `publicacoes.js` | Leitura pública após configuração |
| SQL e metadados Hasura | `nhost/migrations`, `nhost/metadata` | Modelo e permissões por usuário |
| Instalação e limites | `GestaoConfiguracao/11-implantacao-autenticacao-nhost.md` | Guia para ligar serviço real |

**Importante:** componentes entregues são código aplicável, mas **o serviço de autenticação e banco PostgreSQL remoto ainda depende de projeto Nhost autenticado**. Cadastro e login reais não funcionam enquanto o `auth-config.js` estiver vazio; a interface mostra essa condição explicitamente.

Esta extensão não altera os casos UC01–UC09 ou o escopo histórico da P1/P2.


## 5. Atualização de demonstração M3 — 29/11/2026

Para demonstrar UC10–UC16 **sem alegar autenticação real**, foi acrescentado o módulo `prototipo/demo-auth.js`. Quando `auth-config.js` contém subdomínio/região Nhost válidos, a UI mantém o cliente remoto e as permissões Hasura; caso contrário, habilita **modo acadêmico local**, com cadastro em um único navegador, login por e-mail/senha e identificação automática de aluno/docente/solicitante de gestor. A senha não fica em claro: seu derivado PBKDF2 com sal é salvo localmente, mas isso **não transforma o navegador em servidor seguro**. Não usar e-mail/senha reais.

Favoritos, checklist e comunicados demonstrativos ficam no armazenamento local, isolados por conta. O solicitante de gestor pode experimentar a interface editorial **apenas como simulação**, sem `isAdmin`, sem concessão na tabela `portal_admin_grants`, sem acesso a documentos administrativos e sem publicação oficial/remota. A ativação de Nhost e testes reais continuam pendentes; nenhum RF de segurança/autorização do produto real é considerado concluído por este modo.

Os artefatos P1 e P2 permanecem como histórico; esta atualização registra o comportamento efetivo da M3.


## 6. Demonstração sem Nhost (feedback docente, 02/12/2026)

**Decisão de escopo:** o protótipo publicado no GitHub Pages não carrega mais `auth-config.js` nem `auth-client.js`, não estabelece conexão Nhost e não simula autenticação de produção. Os arquivos Nhost, SQL e Hasura permanecem apenas como **histórico técnico**, não como dependência da demonstração. As descrições de segurança remota nas seções anteriores representam o **cenário proposto originalmente**, não a implementação vigente.

A tela `conta.html` disponibiliza três identidades fictícias selecionáveis sem senha, exclusivamente para demonstrar funcionalidades e responsabilidades distintas:

| Ator do protótipo | Interações demonstráveis | Limitações |
|---|---|---|
| Aluno | Consultar áreas públicas, salvar favoritos/checklist, abrir dúvida em conversa, responder, enviar manifestação fictícia de candidatura e acompanhar andamento | Não envia nada para universidade, DRI ou editais |
| Docente | Consultar mobilidade docente, responder dúvidas acadêmicas/documentais, registrar parecer orientativo em manifestação de interesse | Não aprova vagas e não substitui coordenação de curso |
| Gestor | Ver todos os atendimentos, responder/atualizar situação, alterar situação das manifestações, criar/revisar/publicar comunicados ilustrativos | Não acessa dados reais nem publica para outros visitantes |

**Requisitos de demonstração adicionais:**

- **RF21-D — Entrada pré-configurada**: três perfis de exemplo, acesso imediato sem senha ou conexão remota.
- **RF22-D — Conversa acadêmica**: aluno abre dúvida de documentação/editais/assunto acadêmico; docente pode responder documentação/assunto acadêmico; gestor pode responder/administrar todas.
- **RF23-D — Acompanhamento**: aluno consulta histórico de mensagens e estados após alternar de perfil no mesmo navegador.
- **RF24-D — Manifestação de interesse**: aluno registra candidatura ilustrativa, docente escreve parecer orientativo, gestor altera estado; nenhuma inscrição real é feita.
- **RF25-D — Comunicados**: gestor cria conteúdo local e o status “publicado” fica visível na página `publicacoes.html` do mesmo navegador.

**Persistência e privacidade:** `localStorage` é compartilhado por perfis no mesmo navegador para permitir a apresentação encadeada. Não há servidor, sincronização entre dispositivos, controle de identidade, garantia de sigilo ou autorização institucional. O código cliente não pode garantir separação de dados em uma aplicação real. Os três usuários e os dados de demonstração são fictícios. A restauração dos exemplos limpa somente os dados da simulação de dúvidas/candidaturas.

**Arquivos ativos:** `demo-auth.js`, `demo-workflow.js`, `demo-workflow-ui.js`, `auth-ui.js`, `conta.html`, `publicacoes.js`. Casos de uso UC10–UC16 anteriores são um baseline histórico, sem declarar Nhost operacional; UC17 (abrir dúvida), UC18 (responder/triagem), UC19 (interesse de candidatura), UC20 (registrar parecer), UC21 (atualizar estado e comunicar) foram incorporados **somente como demonstração de interface**.

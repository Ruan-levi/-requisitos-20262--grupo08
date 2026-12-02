# Protótipo web — internacionaliza.

**Grupo 08 · Universidade de Fortaleza · Requisitos e Modelagem de Sistemas (2026.2)**

**[Abrir aplicação](https://ruan-levi.github.io/-requisitos-20262--grupo08/) · [Figma](https://www.figma.com/design/wINNQ9DbvhYKjjxyRV2lYc) · [25 wireframes](wireframes/index.html) · [SRS P2](../Requisitos/Especificacao/06-SRS-IEEE830-P2.md)**

Projeto acadêmico independente, inspirado na Diretoria de Relações Internacionais (DRI). **Não é um sistema homologado ou oficial da Unifor.** As informações de universidades e documentos orientam a consulta; não confirmam vagas, editais ativos ou elegibilidade. A área de Comunicação representa trocas fictícias por destinatário no mesmo navegador.

## Estado da versão atual

| Parte | Situação | Observações |
|---|---|---|
| Portal público, rotas e conteúdo | **Implementado como protótipo navegável** | Catálogo demonstrativo mantido em JavaScript; links externos abrem fontes institucionais |
| Universidades e destinos | **Implementado como referência** | 16 instituições em 11 países, filtros e dossiês, incluindo Salamanca |
| Guias, documentação e planejamento | **Implementado como demonstração** | Checklists na navegação pública não enviam dados nem representam inscrição |
| Identidade visual, tema e idioma | **Implementado no navegador** | Nome internacionaliza., referência à marca Unifor, tema claro/escuro e PT/EN/ES; a tradução de conteúdo extenso e documentos oficiais não é completa |
| Login dos três perfis | **Demonstração local funcional** | Formulário de e-mail e senha com contas fictícias predefinidas e cadastro adicional; retorno ao portal principal após autenticar |
| Infraestrutura e autenticação | **Somente simulação local** | Não há banco remoto nem serviço de identidade; acesso por credenciais fictícias públicas |
| Gestão de comunicados | **Simulação funcional** | Gestor pode criar, revisar e publicar comunicados visíveis só neste navegador em /publicacoes.html |
| Conversas, candidaturas e pareceres | **Simulação funcional no portal principal** | Aba Comunicação aparece somente após login fictício; o aluno escolhe Docente ou Gestor como destinatário e acompanha respostas |
| Figma e wireframes | **Artefatos de design versionados/ligados** | O Figma e os SVGs podem representar um estágio anterior à interface mais recente |

O login nunca é requisito para consultar a área pública. **Não utilizar nomes, e-mails ou senhas reais.** A versão demonstrativa é totalmente estática: não transmite mensagens para outros usuários/dispositivos e não oferece autenticação segura de produção. A opção de criar contas adicionais é apenas didática, com dados armazenados neste navegador.

## Demonstração por e-mail/senha e atendimento (02/12/2026)

A página inicial continua sendo o **portal público**. O usuário clica **Entrar / Cadastrar** no cabeçalho, faz login pela tela de e-mail e senha (ou simula novo cadastro), retorna à página inicial e passa a ver a aba **Comunicação**. Não há escolha de papel na tela de login: o perfil é identificado pela conta fictícia. Para trocar de perfil, use **Sair** no cabeçalho e entre com outra conta neste mesmo navegador.

| Perfil | E-mail fictício | Senha de exemplo | Função na aba Comunicação |
|---|---|---|---|
| Aluno — Marina Almeida | `aluno@demo.com` | `Aluno@12345` | Escolhe **Docente** ou **Gestor** como destinatário, envia e acompanha mensagens e interesse de candidatura |
| Docente — Prof. Rafael Costa | `docente@demo.com` | `Docente@12345` | Lê apenas as mensagens **destinadas a docentes**, responde e registra parecer orientativo |
| Gestor — Equipe de Mobilidade (demo) | `gestor@demo.com` | `Gestor@12345` | Lê apenas mensagens **encaminhadas ao gestor**, responde e atualiza andamento; edição de comunicados fictícios disponível em Minha conta |

**Cenário de apresentação:** abra o [portal](index.html), clique em Entrar/Cadastrar e use o aluno. Abra a aba Comunicação, escreva uma pergunta e escolha **Docente**. Saia e entre com a conta de docente; abra Comunicação e responda. Saia, volte ao aluno e mostre a resposta. Repita o processo com uma pergunta **endereçada ao gestor** para confirmar a separação das caixas de atendimento.

Candidaturas e pareceres são **ilustrações**, sem formulário institucional nem validação de vaga. Todos os registros persistem somente no `localStorage` do navegador. E-mails, senhas e nomes são fictícios, visíveis no código; não use dados reais. Em outro dispositivo, as conversas não estarão disponíveis, porque **não há servidor remoto ou comunicação com a Unifor**.

## Funcionalidades adicionais por perfil

**Visitante:** navega por todas as informações públicas, incluindo programas, documentação, universidades, referências internacionais e passo a passo, sem login.

**Aluno:** além das informações públicas, encontra na aba Comunicação conversas com docente/gestor, candidatura de exemplo e **Meu planejamento pessoal**, com tarefas, prazos e progresso por conta. Favoritos/checklist continuam em **Minha conta**.

**Docente:** recebe mensagens endereçadas ao corpo docente de **alunos diferentes**, pode respondê-las, organizar o status de atendimento e elaborar pareceres ilustrativos das candidaturas. Vê indicadores de sua própria caixa de atendimento; não edita o catálogo institucional.

**Gestor:** acompanha atendimentos da gestão e candidaturas, cria/edita/exclui comunicados fictícios na área de conta e acessa a **aba Administração** para criar, editar, ocultar, restaurar e redefinir referências de universidades/convênios. Os filtros e detalhes das páginas **Destinos** e **Universidades** refletem as alterações **apenas neste navegador**; os dados-base, a documentação, os programas e o passo a passo original continuam preservados no código.

**Atenção:** nenhuma conta fornece identidade institucional, segurança de produção ou edição remota do portal. As alterações são fictícias; só quem usar o **mesmo navegador** verá o estado modificado.

## Principais caminhos

| Página | Caminho |
|---|---|
| Início | `/` |
| Central orientativa | `/#/painel` |
| Programas / dupla titulação | `/#/programas`, `/#/programas/dupla-titulacao` |
| Universidades e fontes por curso | `/#/universidades` |
| Catálogo e dossiês | `/#/destinos`, `/#/destinos/salamanca` |
| Processo de mobilidade | `/#/processo` |
| Documentos e checklists | `/#/documentos` |
| Docentes / internacionais | `/#/docentes`, `/#/internacionais` |
| Notícias e orientações | `/#/noticias`, `/#/orientacoes` |
| Planejamento | `/#/planejar` |
| Contatos | `/#/contatos` |
| Cadastro/login fictícios e área pessoal | `/conta.html` |
| Aba Comunicação de aluno, docente e gestor | `/#/comunicacao` |
| Comunicados publicados somente neste navegador | `/publicacoes.html` |

### Usabilidade e identidade

O cabeçalho mantém a marca **internacionaliza.**, referência visual à Unifor e indicação da DRI. A paleta inclui Anil `#004AF7`, Marinho `#132190`, Azul Claro `#87B7FE` e Gelo `#E4F2FE`. Menus e cartões ajustam-se ao tamanho da tela; o modo escuro/iluminado e o idioma selecionado ficam gravados nas preferências locais. A mudança de idioma cobre controles e orientações principais; **não traduz automaticamente documentos oficiais**.

As imagens externas possuem alternativas locais para quando a fonte não carregar. O uso institucional definitivo do logotipo e das fotografias depende das regras e autorizações da universidade.

## Organização do código

```text
prototipo/
├── index.html, style.css, app.js                # Página principal e guias
├── experience.js, experience.css                # Rotas e páginas internas
├── redesign.css, institutional.css, theme.css   # Identidade, layout e aparência
├── portal-settings.js                           # PT/EN/ES, tema e preferências
├── account-locale.js, media-fallback.js         # Localização de contas e mídia
├── conta.html, auth.css, institutional-auth.css # Login, cadastro e espaço pessoal
├── auth-ui.js, demo-auth.js                     # Cadastro e login local por e-mail e senha
├── demo-workflow.js, portal-communication.js   # Dúvidas encaminhadas, respostas e candidaturas
├── e2e/                                          # Testes com Chromium e auditoria de links
├── portal-communication.css                     # Aba Comunicação integrada ao portal
├── publicacoes.html, publicacoes.js             # Comunicados locais de demonstração
├── assets/                                      # SVGs ilustrativos locais
├── tests/                                       # Testes Node nativos
└── wireframes/                                  # Galeria com 25 SVGs
```

O projeto não requer pacotes NPM para a aplicação pública. Marca e fotografias de referência podem ser carregadas de fontes externas. **Nenhuma chave de administração, senha ou segredo deve ser versionado** no frontend.

### Executar localmente

Na raiz do repositório, use um servidor estático, por exemplo:

```bash
python -m http.server 5500 -d prototipo
```

Abra `http://localhost:5500`. Como alternativa, abra a pasta `prototipo/` com a extensão Live Server do VS Code.

Para validar os testes:

```bash
node --test prototipo/tests/*.test.cjs
```

A validação automática verifica integridade, rotas, perfis, casos de uso simulados e preferências. O workflow de Chromium testa navegação e jornada entre papéis. **Não substitui auditoria de acessibilidade assistiva ou teste em dispositivo físico.**

## Fontes e documentação

- [DRI — página inicial](https://unifor.br/dri/inicial) · [Convênios](https://unifor.br/dri/convenios) · [Apoio ao estudante](https://unifor.br/dri/aluno) · [Contatos](https://unifor.br/dri/contatos).
- [Guia Prático do Intercambista — edição de 2024](https://unifor.br/documents/20143/3197315/guia-aluno-intercambista-2024.pdf) e [Manual de Boas Práticas de Internacionalização — 2026](https://unifor.br/documents/d/nei/manual-de-boas-praticas-de-internacionalizacao-atualizado-digital-2026).
- [SRS IEEE 830 da P2](../Requisitos/Especificacao/06-SRS-IEEE830-P2.md), [matriz de consistência](../Requisitos/Especificacao/07-matriz-consistencia-P2.md), [extensão UC10–UC21](../Requisitos/Especificacao/08-extensao-P3-cadastro-perfis.md), [matriz atual](../Requisitos/Especificacao/09-matriz-rastreabilidade-prototipo-atual.md) e [diagramas UML](../diagrams/README.md).
- [Pesquisa de destinos estrangeiros](../GestaoConfiguracao/08-catalogo-universidades-internacionais-2026.md) e [diretrizes visuais](../GestaoConfiguracao/12-diretrizes-visuais-dri-unifor.md).
- [Figma](https://www.figma.com/design/wINNQ9DbvhYKjjxyRV2lYc) · [Galeria de wireframes](wireframes/index.html) · [Pitch e auditoria histórica](../GestaoConfiguracao/09-auditoria-transversal-pitch-2026.md).

Os artefatos P1/P2 são registros **históricos do estágio de especificação**: algumas frases, especialmente sobre funcionalidades ainda não implementadas naquela época, não representam o código mais recente. Para o status operacional atual, considere esta página e a extensão de requisitos. Requisitos como sinalização de conteúdo desatualizado, gestão completa de acessos e auditoria editorial permanecem planejados.

## Publicação

O workflow [Publicar protótipo](../.github/workflows/publicar-prototipo.yml) testa o projeto e publica **somente `prototipo/`** no GitHub Pages a partir de `main`. Os requisitos, pesquisas, diagramas e testes permanecem no repositório, fora do site servido. A tela de conta faz login por e-mail/senha fictícios e volta ao portal, que oferece a aba Comunicação apenas quando a conta local está ativa, somente com sessão demonstrativa. Todo o código e as informações de apresentação pertencem à versão estática.

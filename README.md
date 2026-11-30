# 🌍 internacionaliza. — Portal de Internacionalização

**Universidade de Fortaleza · Grupo 08 · Requisitos e Modelagem de Sistemas · 2026.2**

Protótipo acadêmico de um portal inspirado no atendimento da **Diretoria de Relações Internacionais (DRI)** da Unifor. Ajuda estudantes, docentes e visitantes a descobrir modalidades de internacionalização, pesquisar instituições e compreender as etapas antes de consultar os canais oficiais.

## Acesso rápido

| Plataforma | Acesso |
|---|---|
| 🌐 **Aplicação navegável** | **[Abrir o internacionaliza.](https://ruan-levi.github.io/-requisitos-20262--grupo08/)** |
| 🎨 **Figma** | **[Visualizar as telas do projeto](https://www.figma.com/design/wINNQ9DbvhYKjjxyRV2lYc)** |
| 🧩 **Wireframes** | [Galeria com 25 telas](https://ruan-levi.github.io/-requisitos-20262--grupo08/wireframes/) |
| 🔐 **Contas e perfis** | [Aluno, docente e solicitação de gestor](https://ruan-levi.github.io/-requisitos-20262--grupo08/conta.html) |
| 📚 **Requisitos e casos de uso** | [Documentação acadêmica](Requisitos/README.md) |

**Experiência:** modo claro/escuro, português (PT), inglês (EN) e espanhol (ES) para a interface. As preferências são salvas apenas no navegador. Páginas e documentos institucionais extensos podem permanecer no idioma em que foram publicados.

> **Aviso:** demonstração acadêmica independente, **não oficial da Unifor/DRI**. O uso da identidade visual é uma referência de estudo, não uma homologação institucional. A seleção, as vagas e os editais dependem dos canais oficiais.

## O que o protótipo oferece

| Área | Funcionalidades | Demonstração |
|---|---|---|
| Programas | Intercâmbio, dupla titulação, Buddy Program, EducationUSA, Free Mover | [Programas](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/programas) |
| Universidades | 16 referências em 11 países, filtros e links para portais estrangeiros | [Catálogo](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/destinos) |
| Exemplos por destino | Processo contextualizado, nomeação e páginas oficiais da instituição | [Salamanca](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/destinos/salamanca) |
| Documentação | Guias, fontes da DRI, checklists e documentos por modalidade | [Documentos](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/documentos) |
| Planejamento | Etapas de pesquisa e roteiro orientativo | [Minha jornada](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/planejar) |
| Públicos | Orientações específicas para alunos, docentes e internacionais | [Painel](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/painel) |
| Atendimento | Contatos e links institucionais para confirmar informações | [Contatos](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/contatos) |

**Contas:** em [conta.html](https://ruan-levi.github.io/-requisitos-20262--grupo08/conta.html), alunos, docentes e gestores podem criar **contas demonstrativas locais**, entrar com e-mail/senha e ter o perfil identificado automaticamente; favoritos e checklists ficam salvos **somente no navegador atual**. O gestor pode experimentar um painel editorial **simulado**, sem permissão institucional ou publicação remota. A integração Nhost Auth/Hasura continua pronta, porém **sem backend remoto configurado**; não use senhas pessoais/reais nem confunda a demonstração com autenticação real.

## 🎤 Pitch — como demonstrar

O problema que buscamos resolver é a **dispersão de informações** entre a DRI, os editais, os documentos e as universidades estrangeiras. A solução é orientar o estudante em cada etapa, em vez de apresentar apenas uma lista de links.

1. Abra a [central de internacionalização](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/painel) e apresente os públicos e as modalidades.
2. Acesse o [catálogo](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/destinos) e filtre os destinos.
3. Demonstre a [Universidad de Salamanca](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/destinos/salamanca), seu roteiro e seus portais oficiais.
4. Compare [intercâmbio e dupla titulação](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/programas/dupla-titulacao), mostrando o Requerimento 175 quando aplicável.
5. Apresente os [documentos](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/documentos), a [jornada](https://ruan-levi.github.io/-requisitos-20262--grupo08/#/planejar) e o comportamento responsivo.
6. Encerre mostrando [Figma](https://www.figma.com/design/wINNQ9DbvhYKjjxyRV2lYc), casos de uso, UML e testes.

**Mensagem central:** simplificar o caminho do interesse inicial até a fonte institucional responsável.

## Documentação essencial

Os artefatos históricos da P1 e P2 foram preservados porque comprovam as decisões e a evolução dos requisitos:

| Entregável | Abrir |
|---|---|
| Documento de visão e levantamento | [Elicitação](Requisitos/Elicitacao/README.md) |
| Requisitos funcionais e não funcionais | [Requisitos iniciais](Requisitos/Especificacao/01-requisitos-funcionais-e-nao-funcionais.md) |
| SRS — P2 (IEEE 830) | [Especificação formal](Requisitos/Especificacao/06-SRS-IEEE830-P2.md) |
| Rastreabilidade | [Matriz de consistência](Requisitos/Especificacao/07-matriz-consistencia-P2.md) |
| Diagrama de casos de uso, componentes e implantação | [Diagramas UML](diagrams/README.md) |
| Ampliação de cadastro e casos de uso UC10–UC16 | [Extensão de requisitos](Requisitos/Especificacao/08-extensao-P3-cadastro-perfis.md) |
| Protótipo e testes | [Documentação técnica](prototipo/README.md) |
| Configuração futura do Nhost | [Instruções de implantação](GestaoConfiguracao/11-implantacao-autenticacao-nhost.md) |
| Registro e auditorias anteriores | [Gestão de configuração](GestaoConfiguracao/README.md) |
| Pitch Final M3 e auditoria P1/P2 | [Roteiro, checklist e evidências M3](GestaoConfiguracao/13-pitch-final-M3.md) |

Os relatórios históricos de pesquisa e auditoria permanecem em `GestaoConfiguracao/` para rastreabilidade, sem necessidade de criar um relatório para cada pequena alteração de interface.

## Entregas da disciplina — P1, P2 e M3

| Sprint | Evidência principal | Acompanhamento |
|---|---|---|
| **M1 / P1 — Elicitação e UML inicial** | [Visão, stakeholders, roteiros e achados](Requisitos/Elicitacao/README.md) · [RF/RNF, regras e backlog](Requisitos/Especificacao/README.md) · [UML](diagrams/README.md) | [Milestone M1](https://github.com/Ruan-levi/-requisitos-20262--grupo08/milestone/1); entrevista real e comprovante AVA ainda pendentes |
| **M2 / P2 — SRS e protótipo** | [SRS IEEE 830](Requisitos/Especificacao/06-SRS-IEEE830-P2.md) · [consistência](Requisitos/Especificacao/07-matriz-consistencia-P2.md) · [25 wireframes](prototipo/wireframes/README.md) · [aplicação](prototipo/README.md) | [Milestone M2](https://github.com/Ruan-levi/-requisitos-20262--grupo08/milestone/2); QA manual/links/Project pendentes |
| **M3 — Pitch final** | [Roteiro de 9 minutos, conteúdo e auditoria](GestaoConfiguracao/13-pitch-final-M3.md) · [protótipo navegável](https://ruan-levi.github.io/-requisitos-20262--grupo08/) | [Milestone M3](https://github.com/Ruan-levi/-requisitos-20262--grupo08/milestone/3); material de slides concluído, apresentação e comprovante AVA pendentes |

**Acesso exigido:** o colaborador `marcelobezerra-dotcom` possui permissão **`write` confirmada em 30/11/2026**; [registro de evidências e captura histórica](evidencias/registro-convite-professor.md). A captura antiga mostrava um convite pendente naquela data, e não o estado atual.

**Conferência antes do AVA:** o **PDF final dos slides** já foi gerado para a equipe, mas **ainda não aparece versionado nesta pasta do GitHub**. É necessário enviá-lo via **Add file → Upload files** (sugestão: `Apresentacao/Pitch_Internacionaliza_Grupo08_M3_Design_Profissional.pdf`). Não há comprovação de envio das atividades no AVA. O nome atual do repositório tem um hífen inicial extra em relação ao padrão pedido; uma renomeação exige revisar os links do GitHub Pages e dos slides.

## Desenvolvimento

**Stack atual:** HTML5, CSS3 e JavaScript; hospedagem estática no GitHub Pages; modo demonstrativo de contas com Web Crypto PBKDF2 e armazenamento local isolado por perfil. O projeto preserva cliente Nhost Auth/GraphQL e scripts PostgreSQL/Hasura para implantação futura, ainda sem conexão real.

Rodar os testes a partir da raiz do repositório:

```bash
node --test prototipo/tests/*.test.cjs
```

- [GitHub Actions — CI e publicação](https://github.com/Ruan-levi/-requisitos-20262--grupo08/actions)
- [Issues e pendências](https://github.com/Ruan-levi/-requisitos-20262--grupo08/issues)
- [Milestones M1, M2 e M3](https://github.com/Ruan-levi/-requisitos-20262--grupo08/milestones)
- [Referência de marca — Unifor](https://unifor.br/central-de-marca)
- [DRI — Unifor (fonte institucional)](https://unifor.br/dri/inicial)

## Limitações

O protótipo não realiza inscrições, avaliações de elegibilidade ou confirmação automática de bolsas, vagas e convênios. Checklists informativos não representam envio de documentos pessoais. A autenticação precisa de Nhost remoto configurado, migrações verificadas e testes reais antes de receber contas. A homologação pela Unifor e a submissão ao AVA não devem ser presumidas.

**Grupo 08:** Ruan Levi Ferreira Macedo · Lorhan Dejan Ferreira Macedo · Hiago Queiroz Barreto.

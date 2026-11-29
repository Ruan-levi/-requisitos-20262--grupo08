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
5. **Demonstração ao vivo (3:50–6:20):** catálogo → Espanha → Salamanca → roteiro; dupla titulação → documentação → jornada. Se houver tempo, criar conta fictícia e mostrar perfil detectado automaticamente; conta real Nhost não configurada.
6. **Evolução por sprint + GitHub (6:20–7:55):** M1 (visão/elicitação/RF-RNF/UML), M2 (SRS formal/matriz/wireframes/protótipo/CI), M3 (refinamento, auditoria, pitch). Abrir issues e milestones, reconhecer pendências reais.
7. **Impactos e limites / encerramento (7:55–9:00):** clareza e autonomia; não há inscrições, vagas em tempo real, homologação ou autenticação Nhost remota.

## Evidências e status sem exageros

- **Implementado / demonstrável:** aplicação estática, SPA, conteúdo interno, filtros, destinos, roteiros, checklists informativos, preferências locais.
- **Demonstração M3:** cadastro aluno/docente/gestor ilustrativo, login automático por perfil, favoritos e checklist locais, painéis pessoais, simulação editorial do gestor (somente navegador). Não há autorização, conta ou publicação real no Nhost.
- **Preparado, mas não conectado:** cliente Nhost/GraphQL e migrações PostgreSQL/Hasura, sem serviço remoto configurado.
- **Sem evidência suficiente:** entrevista real (#3), submissão AVA (#10), validação visual cross-browser (#13/#16), conferência integral de links (#14), GitHub Project (#17).
- **Controles de qualidade:** testes de código em `prototipo/tests`, GitHub Actions; execução atual deve ser conferida antes da banca.
- **Atenção às sprints:** criação tardia de artefatos complementares deve ser apresentada como refinamento posterior, nunca retroativamente.
- **Papel do protótipo:** demonstração acadêmica, não plataforma oficial da Unifor/DRI.

## Checklist do grupo

- [x] Material do pitch estruturado segundo todos os seis itens do enunciado.
- [x] Issues #33, #34 e #35 criadas para organizar a preparação M3.
- [x] Milestone M3 (#3) criada e issues #33–#35 vinculadas (verificação por issue #33); issue #36 acrescentada para a melhoria de login.
- [ ] Conferir o resultado da CI e da publicação após a melhoria de login.
- [ ] Testar rotas do protótipo publicadas em navegador desktop e celular.
- [ ] Ensaiar por 8 a 10 minutos, distribuindo falas entre os três integrantes.
- [ ] Entregar PDF no AVA e registrar evidência do envio.

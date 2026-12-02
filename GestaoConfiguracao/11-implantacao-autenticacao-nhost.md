# [HISTÓRICO] Implantação Nhost — proposta arquivada

> **Decisão de 02/12/2026:** após feedback do professor, o Internacionaliza apresentado no GitHub Pages foi convertido em **protótipo com três perfis fictícios predefinidos**, conversas e candidaturas locais, **sem conexão Nhost**. Não é necessário seguir as etapas de provisionamento abaixo para utilizar ou avaliar a versão atual. As orientações e modelos SQL/Hasura foram preservados apenas como registro histórico de uma alternativa de backend que saiu do escopo. [Issue Nhost arquivada como não planejada](https://github.com/Ruan-levi/-requisitos-20262--grupo08/issues/15) · [Manual da versão demonstrativa](../prototipo/README.md)

## Guia de implantação originalmente proposto — não aplicado à versão atual

**Estado verificado em 29/11/2026:** código de autenticação remoto e SQL/Hasura versionados no repositório, demonstração local ativa; **não há evidência de projeto Nhost provisionado e conectado**. Não use a instância Supabase de terceiros que está conectada a outras aplicações. A implantação completa requer acesso autorizado à conta Nhost e a escolha de recursos/limites de custo.

## 1. Ponto de restauração

- Backup anterior à autenticação: [`backup/pre-auth-2026-11-26`](https://github.com/Ruan-levi/-requisitos-20262--grupo08/tree/backup/pre-auth-2026-11-26) — commit `42cd88272ea70f3d47e7cdcc3bfa7e239a681b9e`.
- Backup histórico **Projeto 01**: `backup/projeto-01-2026-11-26`.
- Branch funcional isolada: `feature/nhost-fullstack-roles`.
- O portal público não exige autenticação. Quando `auth-config.js` está vazio, o modo **demonstrativo local** de conta aluno/docente/gestor funciona com dados de teste apenas neste navegador (PBKDF2 + sal para não persistir senha em claro). Esse mecanismo **não é autenticação de produção**. Os formulários reais Nhost só são usados após configurar subdomínio e região.

## 2. Provisionar um projeto independente

1. Acesse [Nhost Dashboard](https://app.nhost.io/) com sua conta. Crie um projeto **dedicado ao Portal de Internacionalização**, não associado a aplicativos existentes.
2. Confira cotas, limites e cobrança antes de confirmar. Escolha região disponível.
3. Copie **apenas** `subdomain` e `region` (dados públicos do serviço).
4. Configure o Nhost Auth para login por email e senha e **verificação obrigatória de email**, além das URLs de redirecionamento válidas para o GitHub Pages. Confirme as opções exatas de origem/redirect no painel da versão utilizada. Se a confirmação usar fluxo diferente da sessão esperada pela página estática, teste e adapte o callback antes de abrir o cadastro a visitantes.
5. **Restrinja a role padrão/permitida de inscrição pública ao papel Hasura não privilegiado `user`.** Nunca exponha papéis `admin`, `editor`, `publicador` como escolha do cliente.
6. Execute a migration SQL do arquivo [`nhost/migrations/0001_portal_identity.sql`](../nhost/migrations/0001_portal_identity.sql) no PostgreSQL **do projeto novo**.
7. Registre as tabelas no Hasura e configure as permissões descritas em [`nhost/metadata/databases/default/tables/`](../nhost/metadata/databases/default/tables/). A estrutura é **modelo YAML para aplicação e revisão**; valide contra os metadados gerados pela versão real do Nhost, não execute importação indiscriminada sem teste.
8. Publique o site com `prototipo/auth-config.js` contendo só `subdomain` e `region` oficiais. Não exponha segredos. Isso é suficiente para apontar as chamadas REST Auth e GraphQL, após confirmação de endpoints e CORS.
9. Teste cadastro e confirmação de email, login/logout, atualização de perfil, checklists e favoritos com contas **fictícias** e navegadores diferentes.
10. Teste autorização por papel: usuário que pede gestor não pode publicar; professor não pode publicar; aluno não pode consultar dados de outros; apenas gestor explicitamente autorizado consegue inserir e alterar conteúdos editoriais.

## 3. Aprovação de gestor (operação privilegiada)

O cadastro administrativo usa somente `options.metadata.requested_role = "administrador"` e cria um perfil comum. A UI exibe 'em análise'. **NÃO use o papel interno Hasura `admin` no navegador.**

Após validação humana de quem terá permissão de gestão, um operador autorizado pode executar **no console privado do PostgreSQL do novo projeto**:

```sql
-- EXEMPLO: substituir pelo endereço da conta confirmada.
insert into public.portal_admin_grants(user_id, granted_by)
select id, null from auth.users where email = 'gestor-aprovado@exemplo.edu.br'
on conflict (user_id) do nothing;
```

Esse SQL deve ser executado **manualmente** em ferramenta administrativa autenticada. O front-end somente consulta a existência da concessão e o servidor Hasura restringe insert/update. Para revogação, excluir a concessão pelo console e revalidar a sessão.

## 4. Banco e autorização

- `portal_profiles`: identidade, perfil acadêmico comum, perfil solicitado.
- `portal_admin_grants`: autorização real de gestor, sem escrita pública.
- `portal_saved_destinations`: favoritos pessoais, chave composta por usuário/destino.
- `portal_checklist_progress`: checklist por usuário/etapa.
- `portal_editorial_entries`: conteúdo gerido por gestor; `public` lê somente status `publicado`.

**Proteção fundamental:** a role Nhost/Hasura é `user` em contas cadastradas, nunca `admin`; a tabela de concessões controla quem edita, e as regras Hasura filtram registros privados por `X-Hasura-User-Id`. A seleção visual de perfil não representa autorização de segurança.

## 5. Verificações obrigatórias antes de considerar concluído

- [ ] Projeto Nhost próprio provisionado e online.
- [ ] SQL aplicado no projeto certo e metadados Hasura validados.
- [ ] Verificação de email, redirecionamentos e CORS testados em GitHub Pages.
- [ ] Cadastro real de aluno, docente e pedido de gestor.
- [ ] Aprovação manual de gestor e tentativa de escalada negada.
- [ ] Provas de isolamento entre usuários (fav/checklist) e de leitura pública.
- [ ] Privacidade/LGPD, limites de cadastro, política de retenção e recuperação de senha.
- [ ] Auditoria e histórico de publicação de conteúdo — o protótipo ainda **não** implementa trilha completa.

## 6. Referências

- [Nhost — login por email e senha](https://docs.nhost.io/products/auth/sign-in-email-password)
- [Nhost — REST Auth](https://docs.nhost.io/reference/auth/post-signup-email-password)
- [Nhost — GraphQL/Hasura Permissions](https://docs.nhost.io/products/graphql/permissions)
- [Nhost — configuração da região e subdomínio](https://docs.nhost.io/platform/cloud/subdomain)

## 7. Bloqueio de provisionamento e próximo passo necessário (29/11/2026)

O GitHub pode ser atualizado por esta integração, mas **a conta Nhost não está conectada ao ChatGPT**, e não existe ferramenta Nhost autorizada para criar/alterar um projeto em nome do grupo. Não presumir provisionamento nem pedir senhas no chat. O cadastro real só pode ser ativado depois de o responsável entrar no [Nhost Cloud Console](https://app.nhost.io/) e criar o projeto.

1. Criar **Internacionaliza — Grupo 08** em uma conta Nhost sob controle do grupo, na modalidade **Starter gratuita** se disponível. [Política oficial de preços](https://nhost.io/pricing): 1 projeto ativo na organização gratuita, pausado após uma semana de inatividade; confira os limites e não selecione planos pagos sem intenção.
2. Após criação, obter do dashboard apenas as duas informações **não secretas**: `subdomain` e `region` (exemplo de região: `sa-east-1`, se houver essa opção no painel; não presumir disponibilidade).
3. Antes de configurar o navegador, aplicar `nhost/migrations/0001_portal_identity.sql`, rastrear as cinco tabelas e conferir as permissões Hasura YAML. **Não colar admin-secret ou URL PostgreSQL com senha em arquivos públicos, issues ou mensagens.**
4. Em Auth, manter cadastro público com role Hasura `user`, não `admin`; confirmar email. Um pedido `requested_role=administrador` é autodeclarado, não concede `portal_admin_grants`.
5. Inserir no `prototipo/auth-config.js` apenas `subdomain`/`region`. **Somente depois** dessas validações a interface deixa a simulação local e usa Nhost Auth/Hasura reais.
6. Registrar testes end-to-end com duas contas fictícias, verificando favoritos e checklist isolados; verificar que aluno/docente/solicitante de gestor não podem editar comunicados, e que uma concessão manual no banco habilita o editor. O logout deve invalidar token de atualização. Não encerrar [issue #15](https://github.com/Ruan-levi/-requisitos-20262--grupo08/issues/15) sem evidências.

### O que está aplicado e o que ainda não está

| Camada | Status em 29/11/2026 |
|---|---|
| Portal público e navegação | Publicados no GitHub Pages |
| Contas aluno/docente/gestor fictícias | Funcionam apenas no armazenamento local do navegador |
| Cliente Nhost Auth e Hasura GraphQL | Código REST/GraphQL integrado à interface; **ainda não testado contra projeto real** |
| Migração PostgreSQL e regras Hasura | Arquivos no GitHub; **não aplicados a um banco remoto conhecido** |
| Projeto Nhost da equipe | **Não provisionado por esta integração** |
| Aprovação real de gestor, auditoria e segurança | Pendentes de banco, permissões e testes manuais |

**Atenção para o pitch de 01/12:** é correto apresentar o protótipo e explicar que Nhost é a tecnologia definida para o backend. Não afirmar que cadastro em nuvem ou administração institucional foram implantados enquanto isso não for demonstrável.

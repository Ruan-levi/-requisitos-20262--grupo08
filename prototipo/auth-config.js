/* Configuração pública de Nhost Auth + Hasura GraphQL.
 *
 * 1. Crie um projeto independente em https://app.nhost.io/
 * 2. Aplique/valide migrations e permissões do diretório nhost/ do repositório.
 * 3. Configure verificação de e-mail e redirecionamentos para o GitHub Pages.
 * 4. Informe SOMENTE subdomain e region públicos abaixo e publique a alteração.
 *
 * Nunca inclua admin-secret, connection string, senhas, tokens nem chaves privadas.
 * Com os campos vazios, o portal continua no MODO DEMONSTRATIVO LOCAL,
 * sem autenticação real, usando contas fictícias somente no navegador.
 *
 * IMPORTANTE: não preencher subdomain/region antes de aplicar as migrations
 * e permissões. A UI troca para autenticação remota ao detectar configuração.
 */
window.PORTAL_NHOST_CONFIG = Object.freeze({
  subdomain: "",
  region: ""
});

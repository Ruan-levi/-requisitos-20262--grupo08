/* Localização da área de contas e dos comunicados.
   Somente textos estáticos: não altera dados, tokens, perfis ou mensagens do servidor.
   Conteúdos oficiais conservam o idioma de publicação. */
(function(){
"use strict";
const entries=[
["Pular para o conteúdo","Skip to content","Ir al contenido"],
["Pular para conteúdo","Skip to content","Ir al contenido"],
["Diretoria de Relações Internacionais","International Relations Office","Dirección de Relaciones Internacionales"],
["Projeto acadêmico não oficial","Unofficial academic project","Proyecto académico no oficial"],
["Portal","Portal","Portal"],["Universidades","Universities","Universidades"],["Documentos","Documents","Documentos"],["Como funciona","How it works","Cómo funciona"],
["Página inicial","Home","Inicio"],["Notícias documentais","Archived news","Noticias archivadas"],["Minha conta","My account","Mi cuenta"],
["ACESSO PESSOAL · PROTÓTIPO ACADÊMICO","PERSONAL ACCESS · ACADEMIC PROTOTYPE","ACCESO PERSONAL · PROTOTIPO ACADÉMICO"],
["Seu próximo passo, do seu jeito.","Your next step, your way.","Su siguiente paso, a su manera."],
["Uma área de preparação para alunos, docentes e gestores. Organize universidades de interesse, consulte documentos e acompanhe suas próximas etapas.","A planning space for students, faculty and managers. Explore universities, documents and next steps.","Un espacio de preparación para estudiantes, docentes y gestores. Explore universidades, documentos y próximos pasos."],
["Continuar explorando sem login →","Explore without signing in →","Seguir explorando sin iniciar sesión →"],
["Vida acadêmica na Unifor","Campus life at Unifor","Vida universitaria en Unifor"],
["Integração Nhost pendente.","Nhost connection pending.","Conexión Nhost pendiente."],
["As telas estão prontas, mas o projeto de autenticação e o banco precisam ser criados e conectados para aceitar cadastros reais. Nenhuma senha é armazenada neste site.","The screens are ready, but a Nhost project and database must be connected before real registration works. No passwords are stored here.","Las pantallas están listas, pero es necesario conectar un proyecto Nhost y su base de datos. Este sitio no almacena contraseñas."],
["Entrar","Sign in","Ingresar"],["Criar conta","Create account","Crear cuenta"],
["Boas-vindas de volta","Welcome back","¡Bienvenido de nuevo!"],
["Escolha sua área de acesso e use seu e-mail e sua senha.","Select your access role and enter your email and password.","Seleccione su perfil e introduzca su correo y contraseña."],
["Entrar como","Sign in as","Entrar como"],["Aluno","Student","Estudiante"],["Professor / docente","Professor / faculty","Profesor / docente"],
["Administrador / gestor","Administrator / manager","Administrador / gestor"],
["E-mail","Email","Correo electrónico"],["Senha","Password","Contraseña"],["Entrar na minha conta","Sign in to my account","Acceder a mi cuenta"],
["Crie sua conta","Create your account","Cree su cuenta"],
["Escolha seu perfil. O cadastro administrativo é uma solicitação e exige aprovação.","Choose your role. Administrator registration is a request and requires approval.","Elija su perfil. El acceso de administrador es una solicitud y requiere aprobación."],
["Tipo de cadastro","Account type","Tipo de cuenta"],
["Administrador / gestor (solicitar acesso)","Administrator / manager (request access)","Administrador / gestor (solicitar acceso)"],
["Para estudantes: salve destinos e organize sua preparação.","For students: save destinations and plan your next steps.","Para estudiantes: guarde destinos y organice su preparación."],
["Nome","Name","Nombre"],["Senha (mínimo 10 caracteres)","Password (at least 10 characters)","Contraseña (mínimo 10 caracteres)"],
["Confirme a senha","Confirm password","Confirme la contraseña"],["Solicitar cadastro","Request account","Solicitar registro"],
["COMO FUNCIONAM OS PERFIS?","HOW DO ROLES WORK?","¿CÓMO FUNCIONAN LOS PERFILES?"],
["Três caminhos, um mesmo portal.","Three paths, one portal.","Tres caminos, un mismo portal."],
["Consulte programas, salve universidades e organize seu checklist de preparação.","Browse programs, save universities and organize your checklist.","Consulte programas, guarde universidades y organice su lista de preparación."],
["Docente","Faculty","Docente"],
["Acesse orientações de mobilidade acadêmica e mantenha seus interesses organizados.","Find academic mobility guidance and keep your interests organized.","Acceda a orientaciones de movilidad académica y organice sus intereses."],
["Administrador","Administrator","Administrador"],
["Gerencie conteúdos apenas após aprovação formal do acesso pelo responsável do projeto.","Manage content only after your access request is approved.","Gestione contenidos únicamente después de la aprobación de su acceso."],
["Por segurança, escolher “administrador” não concede permissões de gestor. Todo acesso administrativo depende de autorização no banco de dados.","For security, choosing administrator does not grant management privileges. Access requires server-side authorization.","Por seguridad, seleccionar administrador no otorga privilegios. El acceso requiere autorización en el servidor."],
["SUA ÁREA","YOUR SPACE","SU ESPACIO"],["Olá!","Hello!","¡Hola!"],["Sair da conta","Sign out","Cerrar sesión"],
["Universidades favoritas","Saved universities","Universidades favoritas"],
["Salve instituições de referência para pesquisar depois. Não há inscrição automática.","Save institutions to review later. This does not submit an application.","Guarde instituciones para consultar después. No se realiza ninguna solicitud."],
["Escolha uma instituição","Choose an institution","Elija una institución"],
["Salvar universidade","Save university","Guardar universidad"],["Meu checklist","My checklist","Mi lista de preparación"],
["O progresso é salvo na sua conta, se o backend estiver configurado.","Progress is saved to your account when the backend is configured.","Su progreso se guarda en su cuenta si el servidor está configurado."],
["Definir a modalidade","Choose a program type","Definir la modalidad"],["Consultar o edital vigente","Check current calls","Consultar la convocatoria vigente"],
["Pesquisar a universidade","Research the university","Investigar la universidad"],
["Conferir idioma e documentos","Check language and documents","Verificar idioma y documentos"],
["Planejar custos e viagem","Plan costs and travel","Planificar costos y viaje"],
["Confirmar orientações com a DRI","Confirm details with DRI","Confirmar orientaciones con la DRI"],
["Consultar documentação →","Browse documents →","Consultar documentación →"],
["Espaço do docente","Faculty space","Espacio docente"],
["Consulte os programas de mobilidade docente, pesquisa internacional e cooperação acadêmica.","Review faculty mobility, international research and academic cooperation.","Consulte movilidad docente, investigación internacional y cooperación académica."],
["Abrir orientações para docentes →","Open faculty guidance →","Abrir orientaciones para docentes →"],
["Acesso de gestor em análise.","Manager access under review.","Acceso de gestor en revisión."],
["Seu pedido foi registrado no cadastro; um administrador autorizado precisa conceder acesso no banco. Enquanto isso, você pode utilizar a área comum.","Your request is pending approval in the database. You can use the regular account area.","Su solicitud espera aprobación en la base de datos. Mientras tanto puede utilizar el área común."],
["GESTÃO AUTORIZADA","AUTHORIZED MANAGEMENT","GESTIÓN AUTORIZADA"],
["Publicar orientação institucional","Publish institutional guidance","Publicar orientación institucional"],
["Apenas usuários explicitamente autorizados no banco podem enviar registros editoriais. Estes conteúdos são um módulo complementar e não alteram as páginas fixas existentes.","Only approved managers may create editorial entries. This module does not change existing public pages.","Solo gestores autorizados pueden crear contenidos. Este módulo no modifica las páginas públicas existentes."],
["Título","Title","Título"],["Texto","Text","Texto"],["Fonte oficial (https://)","Official source (https://)","Fuente oficial (https://)"],
["Status","Status","Estado"],["Rascunho","Draft","Borrador"],["Em revisão","In review","En revisión"],["Publicado","Published","Publicado"],
["Salvar conteúdo","Save content","Guardar contenido"],
["Protótipo acadêmico não oficial · Grupo 08 ·","Unofficial academic prototype · Group 08 ·","Prototipo académico no oficial · Grupo 08 ·"],
["Contatos oficiais DRI","Official DRI contacts","Contactos oficiales de la DRI"],
["Identidade visual Unifor","Unifor visual identity","Identidad visual de Unifor"],
["Voltar ao portal","Back to portal","Volver al portal"],
["CONTEÚDO EDITORIAL · PROTÓTIPO ACADÊMICO","EDITORIAL CONTENT · ACADEMIC PROTOTYPE","CONTENIDO EDITORIAL · PROTOTIPO ACADÉMICO"],
["Comunicados e orientações","Announcements and guidance","Comunicados y orientaciones"],
["Registros complementares do projeto. Para prazos, editais e orientações oficiais, consulte sempre a DRI da Unifor.","Complementary information. Always check deadlines and official calls with Unifor's DRI.","Información complementaria. Consulte fechas y convocatorias oficiales con la DRI de Unifor."],
["Voltar ao portal →","Back to portal →","Volver al portal →"],
["Imagem institucional de referência","Institutional image","Imagen institucional de referencia"],
["Este é um protótipo acadêmico independente e não oficial; informações cadastradas não equivalem à aprovação da DRI ou da Unifor.","This is an independent, unofficial academic prototype. Entries are not approved by DRI or Unifor.","Este es un prototipo académico independiente y no oficial. Los registros no equivalen a la aprobación de la DRI o Unifor."],
["Carregando publicações...","Loading announcements...","Cargando publicaciones..."],
["Confirmar com a DRI","Confirm with DRI","Confirmar con la DRI"],
["voce@exemplo.com","you@example.com","usted@ejemplo.com"],["Sua senha","Your password","Su contraseña"],
["Nenhuma universidade salva ainda.","No saved universities yet.","Aún no hay universidades guardadas."]
];

// Mensagens dinâmicas das telas de aluno, docente e gestão.
entries.push(
 ["Remover","Remove","Eliminar"],
 ["Perfil:","Role:","Perfil:"],
 ["Gestor autorizado","Authorized manager","Gestor autorizado"],
 ["Olá,","Hello,","¡Hola,"],
 ["Nenhuma universidade salva ainda.","No universities saved yet.","Aún no hay universidades guardadas."],
 ["Esta universidade já está na sua lista.","This university is already saved.","Esta universidad ya está guardada."],
 ["Universidade salva na sua conta.","University saved to your account.","Universidad guardada en su cuenta."],
 ["Checklist atualizado.","Checklist updated.","Lista de preparación actualizada."],
 ["Você saiu da conta.","You have signed out.","Ha cerrado la sesión."],
 ["Autenticação concluída.","Sign-in successful.","Inicio de sesión correcto."],
 ["Acesso administrativo não autorizado.","Administrative access not authorized.","Acceso administrativo no autorizado."],
 ["Conteúdos registrados","Saved announcements","Contenidos registrados"],
 ["Nenhum conteúdo editorial registrado.","No editorial entries yet.","Todavía no hay contenidos editoriales."],
 ["Status:","Status:","Estado:"],
 ["Enviar à revisão","Send for review","Enviar a revisión"],
 ["Publicar","Publish","Publicar"],
 ["Situação editorial atualizada.","Editorial status updated.","Estado editorial actualizado."],
 ["Área do estudante, com favoritos e checklist salvos na sua conta.","Student space with favorites and checklist saved to your account.","Espacio del estudiante con favoritos y lista de preparación guardados en su cuenta."],
 ["Área acadêmica para docentes, pesquisa e interesses pessoais. O perfil é autodeclarado.","Faculty space for academic mobility and research. The role is self-declared.","Espacio académico para docentes, movilidad e investigación. El perfil es autodeclarado."],
 ["O cadastro solicita acesso de gestor. Somente uma autorização no banco habilitará as funções administrativas.","Manager registration is a request. Only backend approval enables administrative tools.","El registro de gestor es una solicitud. Solo la autorización en la base de datos permite administrar."],
 ["Os comunicados aguardam a configuração do banco Nhost do projeto. As demais páginas públicas continuam acessíveis.","Announcements are waiting for the Nhost database to be configured. Public pages remain available.","Los comunicados esperan la configuración de Nhost. Las páginas públicas siguen disponibles."],
 ["Nenhum comunicado foi publicado ainda.","No announcements have been published yet.","Todavía no se han publicado comunicados."],
 ["Consultar fonte oficial ↗","View official source ↗","Consultar la fuente oficial ↗"],
 ["Fonte não disponível","Source unavailable","Fuente no disponible"],
 ["Publicações indisponíveis no momento.","Announcements are currently unavailable.","Los comunicados no están disponibles por el momento."],
 ["Nenhum conteúdo foi publicado ainda.","No content has been published yet.","Aún no se ha publicado contenido."]
);

// Textos adicionais do fluxo de contas demonstrativas da Sprint M3.
entries.push(
 ["Visitante","Visitor","Visitante"],
 ["Consulte programas, universidades e documentos sem cadastro.","Browse programs, universities and documents without an account.","Consulte programas, universidades y documentos sin crear una cuenta."],
 ["Continuar como visitante","Continue as a visitor","Continuar como visitante"],
 ["Escolha um perfil fictício para preencher o formulário acima.","Choose a demo profile to fill in the form above.","Elija un perfil ficticio para completar el formulario anterior."],
 ["Explorar perfis de demonstração","Explore demo profiles","Explorar perfiles de demostración"],
 ["Gestor","Manager","Gestor"],
 ["Meus pedidos e respostas →","My requests and replies →","Mis solicitudes y respuestas →"],
 ["Abrir a aba Comunicação no portal →","Open portal messages →","Abrir mensajes del portal →"],
 ["Modo de demonstração local ativo.","Local demonstration mode is active.","Modo de demostración local activo."],
 ["Você pode criar uma conta de aluno, docente ou gestor e entrar com ela. O perfil é reconhecido automaticamente no login. Os dados ficam somente neste navegador, não em um banco remoto.","Create a student, faculty, or manager demo account and sign in. Your role is detected automatically. Data is stored only in this browser, not a remote database.","Cree una cuenta de demostración de alumno, docente o gestor e inicie sesión. El perfil se detecta automáticamente. Los datos se guardan solo en este navegador, no en una base remota."],
 ["Não use e-mail ou senha pessoais.","Do not use your personal email address or password.","No utilice su correo o contraseña personales."],
 ["Este modo não concede acesso institucional. Para contas reais e controle de permissões é necessário configurar o Nhost.","This mode does not grant institutional access. Real accounts and permissions require configuring Nhost.","Este modo no concede acceso institucional. Las cuentas reales y los permisos requieren configurar Nhost."],
 ["Entre com seu e-mail e sua senha. Seu perfil será identificado pela conta criada, sem precisar escolhê-lo novamente.","Sign in using your email and password. Your role will be detected automatically from your account.","Ingrese su correo y contraseña. El perfil se reconocerá automáticamente según su cuenta."],
 ["Escolha seu perfil de aluno, docente ou gestor. No modo local, o acesso do gestor é uma simulação; no Nhost real, exige aprovação.","Choose a student, faculty, or manager profile. Local manager access is simulated; real Nhost access requires approval.","Elija un perfil de alumno, docente o gestor. El acceso local del gestor es simulado; el acceso real en Nhost requiere aprobación."],
 ["Uma conta de gestor pode experimentar a interface editorial no modo de demonstração, mas isso não representa autorização institucional. Em um sistema real, apenas o backend pode conceder permissões administrativas.","A manager demo account can try the editorial interface, but this does not grant institutional access. Real administrative permissions must be assigned on the server.","Una cuenta demo de gestor puede probar la interfaz editorial, pero no concede acceso institucional. Solo el servidor puede asignar permisos administrativos reales."],
 ["Na demonstração, seu progresso fica neste navegador. Com um backend configurado, poderá ficar associado à sua conta.","In the demo, progress remains in this browser. With a configured backend, it can be linked to your account.","En la demostración, el progreso queda en este navegador. Con un backend configurado, puede asociarse a su cuenta."],
 ["Conteúdos e orientações","Content and guidance","Contenidos y orientaciones"],
 ["No modo local, as publicações são somente uma simulação salva neste navegador; não aparecem para outros visitantes e não são informações oficiais. Com Nhost, somente gestores autorizados no servidor podem publicar.","In local mode, announcements are simulated and saved only in this browser; they are not official or visible to other visitors. With Nhost, only server-authorized managers can publish.","En modo local, las publicaciones son simuladas y se guardan solo en este navegador; no son oficiales ni visibles para otros visitantes. Con Nhost, solo gestores autorizados en el servidor pueden publicar."],
 ["A conta de gestor terá um painel ilustrativo salvo somente neste navegador; não concede autorização institucional.","The manager account has an illustrative panel saved only in this browser; it does not grant institutional access.","La cuenta de gestor tendrá un panel ilustrativo guardado solo en este navegador; no concede acceso institucional."],
 ["Gestor demonstrativo (sem autorização real)","Demo manager (no real authorization)","Gestor demostrativo (sin autorización real)"],
 ["GESTÃO DEMONSTRATIVA · SOMENTE NO NAVEGADOR","DEMO MANAGEMENT · BROWSER ONLY","GESTIÓN DEMOSTRATIVA · SOLO EN EL NAVEGADOR"],
 ["Conta demonstrativa criada. Seus dados existem apenas neste navegador; não use senha pessoal.","Demo account created. Data remains only in this browser; do not use a personal password.","Cuenta demo creada. Los datos quedan solo en este navegador; no use su contraseña personal."],
 ["Comunicado demonstrativo salvo somente neste navegador. Não foi publicado pela DRI.","Demo announcement saved only in this browser. It was not published by the DRI.","Comunicado demo guardado solo en este navegador. No fue publicado por la DRI."]
);

const maps={en:new Map(entries.map(row=>[row[0],row[1]])),es:new Map(entries.map(row=>[row[0],row[2]]))};
const originalTexts=new WeakMap();
const originalPlaceholders=new WeakMap();
function translate(){
 const language=window.PortalPreferences?.language||"pt";
 const dict=maps[language];
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{
  acceptNode(node){
   if(!node.parentElement||node.parentElement.closest("script,style,textarea,option[data-private],#authStatus,#favoritesList,#editorialList,#accountGreeting,#accountDetails"))return NodeFilter.FILTER_REJECT;
   return node.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
  }
 });
 const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
 for(const node of nodes){
  if(!originalTexts.has(node))originalTexts.set(node,node.nodeValue);
  const before=originalTexts.get(node),key=before.trim();
  const replacement=language==="pt"?key:(dict?.get(key)||key);
  node.nodeValue=before.replace(key,replacement);
 }
 for(const el of document.querySelectorAll("input[placeholder],textarea[placeholder]")){
  if(!originalPlaceholders.has(el))originalPlaceholders.set(el,el.getAttribute("placeholder"));
  const before=originalPlaceholders.get(el);
  el.setAttribute("placeholder",language==="pt"?before:(dict?.get(before)||before));
 }
 const isPosts=!!document.getElementById("publicList");
 document.title=isPosts
  ? (language==="es"?"Comunicados | Internacionaliza":language==="en"?"Announcements | Internacionaliza":"Comunicados | Internacionaliza")
  : (language==="es"?"Mi cuenta | Internacionaliza":language==="en"?"My account | Internacionaliza":"Minha conta | Internacionaliza");
}
function t(value){
 const l=window.PortalPreferences?.language||"pt";
 return l==="pt"?value:(maps[l]?.get(value)||value);
}
window.PortalAccountLocale={t,translate};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",translate,{once:true});else translate();
window.addEventListener("portal:language",translate);
})();

const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const {createClient:createAuth}=require("../demo-auth.js");
const {createClient:createDrafts}=require("../portal-academic-drafts.js");
const {webcrypto}=require("node:crypto");
function memoryStorage(){const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
const source=p=>fs.readFileSync(path.join(root,p),"utf8");

test("login exibe formulário e opção recolhida, sem credenciais abertas no HTML",()=>{
 const html=source("conta.html");
 assert.match(html,/id="loginForm"/);assert.match(html,/id="registerForm"/);
 assert.match(html,/<details class="demo-quick-access" id="demoAccess">/);
 assert.match(html,/data-demo-fill="aluno"/);assert.match(html,/data-demo-fill="docente"/);assert.match(html,/data-demo-fill="gestor"/);
 assert.doesNotMatch(html,/(?:aluno|docente|gestor)@demo\.com/i);
 assert.doesNotMatch(html,/(?:Aluno|Docente|Gestor)@12345/);
 assert.doesNotMatch(html,/demo-role-card|demo-role-list/);
});

test("rotas e scripts novos existem sem remover documentação e catálogo originais",()=>{
 const home=source("index.html"),app=source("experience.js");
 for(const p of ["portal-student-space.js","portal-faculty-space.js","portal-profile-home.js",
   "portal-academic-drafts.js","portal-academic-draft-ui.js","portal-spaces.css"]){
  assert.match(home,new RegExp(p.replace(/[.*+?^{}()|[\]\\]/g,"\\$&")),p);
 }
 assert.match(home,/id="profileHighlights"/);
 assert.match(home,/href="#\/documentos"/);
 assert.match(home,/href="#\/universidades"/);
 assert.match(home,/href="#\/comunicacao"/);
 for(const route of ["documentos","processo","universidades","destinos","comunicacao","meu-intercambio","area-docente","administracao"])
  assert.ok(app.includes("case '"+route+"':"),route);
 assert.match(app,/verifiedDestinations/);
});

test("docente cria, altera e remove rascunho; gestor vê e avalia; aluno não cria",async()=>{
 const storage=memoryStorage(),auth=createAuth({storage,crypto:webcrypto}),api=createDrafts({storage});
 const student=await auth.login({email:"aluno@demo.com",password:"Aluno@12345"});
 assert.throws(()=>api.add(student,{title:"Teste de sugestão",body:"Texto de orientação acadêmica.",sourceUrl:"https://unifor.br"}),/Somente docentes/);
 const teacher=await auth.login({email:"docente@demo.com",password:"Docente@12345"});
 const item=api.add(teacher,{title:"Equivalência acadêmica",body:"Verificar o plano de ensino de maneira orientativa.",sourceUrl:"https://unifor.br/dri/contatos"});
 assert.equal(api.list(teacher).length,1);
 api.update(teacher,item.id,{title:"Equivalência acadêmica atualizada",body:"Comparar disciplinas com o coordenador acadêmico.",sourceUrl:"https://unifor.br/dri/contatos"});
 assert.match(api.list(teacher)[0].title,/atualizada/);
 const manager=await auth.login({email:"gestor@demo.com",password:"Gestor@12345"});
 assert.equal(api.list(manager).length,1);
 assert.throws(()=>api.review(teacher,item.id,"aprovado"),/Somente gestor/);
 api.review(manager,item.id,"aprovado");
 assert.equal(api.list(teacher)[0].status,"aprovado");
 assert.throws(()=>api.update(teacher,item.id,{title:"Título alterado",body:"Novo texto acadêmico adequado.",sourceUrl:"https://unifor.br"}),/pendentes/);
 api.remove(manager,item.id);assert.equal(api.list(manager).length,0);
});

test("editorial fictício suporta comunicado aviso de edital e orientação",async()=>{
 const storage=memoryStorage(),client=createAuth({storage,crypto:webcrypto});
 await client.login({email:"gestor@demo.com",password:"Gestor@12345"});
 const item=await client.createEditorial({title:"Aviso de edital fictício",body:"Consulta de documento exclusivamente fictício.",sourceUrl:"https://unifor.br/dri/contatos",kind:"edital",status:"rascunho"});
 assert.equal(item.kind,"edital");
 await client.editEditorial(item.id,{title:"Orientação de mobilidade",body:"Orientações acadêmicas ilustrativas de mobilidade.",sourceUrl:"https://unifor.br/dri/contatos",kind:"orientacao",status:"publicado"});
 assert.equal((await client.publishedEditorial())[0].kind,"orientacao");
 await assert.rejects(()=>client.createEditorial({title:"Tipo inadequado",body:"Exemplo somente de uso interno.",sourceUrl:"https://unifor.br",kind:"admin",status:"publicado"}),/Tipo editorial/);
});

test("Mensagens tem busca de atendimentos e perfis têm áreas específicas",()=>{
 const messages=source("portal-communication.js");
 const student=source("portal-student-space.js"),faculty=source("portal-faculty-space.js");
 assert.match(messages,/id="messagesInbox"/);
 assert.match(messages,/Buscar aluno, assunto ou mensagem/);
 assert.match(messages,/Meus pedidos/);
 assert.match(student,/studentCompare/);
 assert.match(student,/studentInterestForm/);
 assert.match(student,/studentSaveFavorite/);
 assert.match(faculty,/facultyInboxSummary/);
 assert.match(faculty,/facultyDrafts|renderTeacher/);
});

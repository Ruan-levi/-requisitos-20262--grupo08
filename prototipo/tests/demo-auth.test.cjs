const {test}=require("node:test");
const assert=require("node:assert/strict");
const {webcrypto}=require("node:crypto");
const demo=require("../demo-auth.js");
function store(){const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),snapshot:()=>[...m.values()]};}
test("cadastro de docente e login sem escolha de perfil; senha não armazenada em claro",async()=>{
  const storage=store(),client=demo.createClient({storage,crypto:webcrypto});
  await client.register({name:"Docente Teste",email:"DOC@exemplo.com",password:"SenhaForte#123",role:"docente"});
  assert.equal((await client.loadIdentity()).role,"docente");
  assert.ok(!JSON.stringify(storage.snapshot()).includes("SenhaForte#123"));
  await client.logout();
  await assert.rejects(()=>client.login({email:"doc@exemplo.com",password:"SenhaErrada#123"}),/incorretos/);
  assert.equal((await client.login({email:"doc@exemplo.com",password:"SenhaForte#123"})).role,"docente");
  assert.equal((await demo.createClient({storage,crypto:webcrypto}).restore()).role,"docente");
  await assert.rejects(()=>client.register({name:"Outro Docente",email:"doc@exemplo.com",password:"SenhaForte#123",role:"aluno"}),/já foi cadastrado/);
});
test("contas de alunos e gestores locais não se confundem e não concedem admin no servidor",async()=>{
  const storage=store(),client=demo.createClient({storage,crypto:webcrypto});
  await client.register({name:"Gestor Exemplo",email:"gestor@exemplo.com",password:"SenhaForte#123",role:"administrador"});
  const manager=await client.loadIdentity();
  assert.equal(manager.role,"aluno");assert.equal(manager.isAdmin,false);assert.equal(manager.isDemoManager,true);
  await client.saveFavorite("salamanca",true);await client.saveProgress("edital",true);
  const item=await client.createEditorial({title:"Comunicado ilustrativo",body:"Conteúdo de demonstração local",sourceUrl:"https://unifor.br/dri/contatos",status:"rascunho"});
  await client.updateEditorial(item.id,"publicado");assert.equal((await client.editorial())[0].status,"publicado");
  await client.logout();
  await client.register({name:"Aluno Exemplo",email:"aluno@exemplo.com",password:"SenhaForte#123",role:"aluno"});
  assert.deepEqual(await client.favorites(),[]);assert.deepEqual(await client.progress(),[]);
  assert.equal((await client.loadIdentity()).isDemoManager,false);
  await assert.rejects(()=>client.editorial(),/exclusiva/);
  await assert.rejects(()=>client.saveFavorite("../../../admin",true),/inválido/);
});
test("interface em modo local mantém o login aberto e identifica perfil pela conta",()=>{
  const fs=require("node:fs"),path=require("node:path");
  const base=path.resolve(__dirname,"..");
  const html=fs.readFileSync(path.join(base,"conta.html"),"utf8");
  const ui=fs.readFileSync(path.join(base,"auth-ui.js"),"utf8");
  assert.match(html,/src="\.\/demo-auth\.js"/);
  assert.match(html,/id="registerRole"/);
  assert.doesNotMatch(html,/id="loginRole"/);
  assert.match(ui,/const client=window\.PortalDemoAuth\.createClient\(\)/);
  assert.doesNotMatch(html,/src="\.\/auth-client\.js"/);
  assert.doesNotMatch(html,/src="\.\/auth-config\.js"/);
  assert.match(html,/data-demo-fill="aluno"/);
  assert.match(html,/data-demo-fill="docente"/);
  assert.match(html,/data-demo-fill="gestor"/);
  assert.doesNotMatch(ui,/input\.disabled=true;\s*return;/);
});


test("links da conta apontam ao index.html, nao ao fragmento da pagina de cadastro",()=>{
  const fs=require("node:fs"),path=require("node:path"),base=path.resolve(__dirname,"..");
  const account=fs.readFileSync(path.join(base,"conta.html"),"utf8");
  const announcements=fs.readFileSync(path.join(base,"publicacoes.html"),"utf8");
  const ui=fs.readFileSync(path.join(base,"auth-ui.js"),"utf8");
  for(const [name,html] of [["conta",account],["publicacoes",announcements]]){
    assert.doesNotMatch(html,/href="\.\/#\//,name+": links nao devem permanecer no documento secundario");
    assert.match(html,/href="\.\/index\.html#\/painel"/);
  }
  assert.match(ui,/a\.href="\.\/index\.html#\/destinos\/"/);
});
test("gestor demonstrativo identificado sem rotulo inicial de aluno",()=>{
  const fs=require("node:fs"),path=require("node:path"),base=path.resolve(__dirname,"..");
  const ui=fs.readFileSync(path.join(base,"auth-ui.js"),"utf8");
  assert.match(ui,/account\.isDemoManager\?ui\("Gestor demonstrativo \(sem autorização real\)"\):roleText\(account\.role\)/);
  assert.match(ui,/identity\.isDemoManager\?ui\("Gestor demonstrativo \(sem autorização real\)"\):roleText\(identity\.role\)/);
});

test("tres logins ficticios exigem email e senha e preservam sessao local",async()=>{
  const storage=store(),client=demo.createClient({storage,crypto:webcrypto});
  assert.equal(client.profiles.length,3);
  const student=await client.login({email:"aluno@demo.com",password:"Aluno@12345"});
  assert.equal(student.role,"aluno");assert.equal(student.isDemoManager,false);
  await client.saveFavorite("salamanca",true);
  const teacher=await client.login({email:"docente@demo.com",password:"Docente@12345"});
  assert.equal(teacher.role,"docente");assert.deepEqual(await client.favorites(),[]);
  const manager=await client.login({email:"gestor@demo.com",password:"Gestor@12345"});
  assert.equal(manager.isDemoManager,true);assert.equal(manager.isAdmin,false);
  assert.equal((await demo.createClient({storage,crypto:webcrypto}).restore()).id,"demo-gestor");
  const item=await client.createEditorial({title:"Comunicado de teste de mobilidade",body:"Texto ficticio para a area de publicacoes.",sourceUrl:"https://unifor.br/dri/contatos",status:"publicado"});
  assert.ok((await client.publishedEditorial()).some(x=>x.id===item.id));
  await client.login({email:"aluno@demo.com",password:"Aluno@12345"});
  assert.deepEqual(await client.favorites(),["salamanca"]);
  await assert.rejects(()=>client.login({email:"gestor@demo.com",password:"SenhaErrada#123"}),/incorretos/);
});

test("portal conserva area publica e disponibiliza Comunicacao somente com login ficticio",()=>{
 const fs=require("node:fs"),path=require("node:path"),base=path.resolve(__dirname,"..");
 const index=fs.readFileSync(path.join(base,"index.html"),"utf8");
 const router=fs.readFileSync(path.join(base,"experience.js"),"utf8");
 const authUI=fs.readFileSync(path.join(base,"auth-ui.js"),"utf8");
 assert.match(index,/href="#\/comunicacao"[^>]*data-portal-private/);
 assert.match(index,/src="\.\/portal-communication\.js"/);
 assert.match(router,/case 'comunicacao'/);
 assert.match(authUI,/window\.location\.assign\("\.\/index\.html#inicio"\)/);
 assert.doesNotMatch(authUI,/data-demo-role/);
});

test("gestor fictício pode editar e excluir comunicados, docente e aluno não",async()=>{
  const storage=store(),client=demo.createClient({storage,crypto:webcrypto});
  const user=await client.login({email:"gestor@demo.com",password:"Gestor@12345"});
  assert.equal(user.isDemoManager,true);
  const publication=await client.createEditorial({title:"Comunicado inicial",body:"Mensagem fictícia para demonstrar edição.",sourceUrl:"https://unifor.br/dri/contatos",status:"publicado"});
  await client.editEditorial(publication.id,{title:"Comunicado atualizado",body:"Texto alterado pelo gestor fictício no navegador.",sourceUrl:"https://unifor.br/dri/convenios",status:"publicado"});
  assert.equal((await client.publishedEditorial()).find(x=>x.id===publication.id).title,"Comunicado atualizado");
  await client.login({email:"docente@demo.com",password:"Docente@12345"});
  await assert.rejects(()=>client.editEditorial(publication.id,{title:"Docente não autorizado",body:"Texto de origem fictício de docente.",sourceUrl:"https://unifor.br/dri/contatos",status:"publicado"}),/exclusiva/);
  await assert.rejects(()=>client.deleteEditorial(publication.id),/exclusiva/);
  await client.login({email:"gestor@demo.com",password:"Gestor@12345"});
  await client.deleteEditorial(publication.id);
  assert.equal((await client.publishedEditorial()).some(x=>x.id===publication.id),false);
});

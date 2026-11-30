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
  assert.match(ui,/realClient\.configured\?realClient:window\.PortalDemoAuth\.createClient/);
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

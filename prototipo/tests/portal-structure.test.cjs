const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");

test("portal permanece aberto e oferece Comunicação somente a contas fictícias",()=>{
 const home=read("index.html"),account=read("conta.html"),ui=read("auth-ui.js"),router=read("experience.js");
 for(const route of ["programas","universidades","documentos","processo","destinos","contatos"])
   assert.ok(home.includes('href="#/'+route+'"'),route);
 assert.match(home,/href="#\/comunicacao"[^>]*data-portal-private/);
 assert.match(home,/src="\.\/portal-communication\.js"/);
 assert.match(home,/src="\.\/demo-workflow\.js"/);
 assert.match(account,/src="\.\/demo-auth\.js"/);
 assert.match(account,/id="loginEmail"/);
 assert.match(account,/id="loginPassword"/);
 assert.match(account,/id="registerRole"/);
 for(const role of ["aluno","docente","gestor"]){
   assert.ok(account.includes('data-demo-fill="'+role+'"'));
 }
 assert.match(ui,/window\.location\.assign\("\.\/index\.html#inicio"\)/);
 assert.match(router,/case 'comunicacao'/);
 assert.doesNotMatch(home,/auth-client\.js|auth-config\.js/);
 assert.doesNotMatch(account,/auth-client\.js|auth-config\.js/);
});

test("a nova versão não referencia serviços remotos de autenticação ou banco",()=>{
 const scripts=["app.js","experience.js","auth-ui.js","demo-auth.js","demo-workflow.js",
  "portal-communication.js","publicacoes.js"];
 for(const name of scripts){
   const code=read(name);
   assert.doesNotThrow(()=>new Function(code),name);
   assert.doesNotMatch(code,/\.graphql\.|\/v1\/(?:signin|signup)|admin-secret|\.auth\..*\.run/i,name);
 }
 for(const obsolete of ["auth-client.js","auth-config.js","demo-workflow-ui.js","demo-workflow.css"])
   assert.equal(fs.existsSync(path.join(root,obsolete)),false,obsolete+" não pertence ao código atual");
});

test("papéis de demonstração respeitam destinatário e renderizam texto sem HTML fornecido",()=>{
 const ui=read("portal-communication.js"),workflow=read("demo-workflow.js");
 assert.match(workflow,/ticket\.recipientRole==="gestor"/);
 assert.match(workflow,/ticket\.recipientRole==="docente"/);
 assert.match(workflow,/ticket\.authorId===identity\.id/);
 assert.match(ui,/textContent=String\(text\)/);
 assert.match(ui,/Escolha quem deve receber sua mensagem/);
 assert.match(workflow,/Somente alunos enviam dúvidas/);
 assert.match(workflow,/Somente docentes demonstrativos registram parecer/);
});

test("documentação vigente distingue as sprints históricas da demonstração atual",()=>{
 const doc=fs.readFileSync(path.join(root,"../Requisitos/Especificacao/08-extensao-P3-cadastro-perfis.md"),"utf8");
 const matrix=fs.readFileSync(path.join(root,"../Requisitos/Especificacao/09-matriz-rastreabilidade-prototipo-atual.md"),"utf8");
 const uml=fs.readFileSync(path.join(root,"../diagrams/04-casos-de-uso-demonstracao.puml"),"utf8");
 for(let n=10;n<=21;n++)assert.match(doc,new RegExp("UC"+n));
 for(let n=15;n<=25;n++)assert.match(matrix,new RegExp("RF"+n+"-D"));
 assert.match(doc,/baseline histórico/);
 assert.match(uml,/UC17/);
 assert.match(uml,/UC21/);
});


test("referências locais de CSS JS imagens e links das três páginas existentes",()=>{
  for(const file of ["index.html","conta.html","publicacoes.html"]){
    const html=read(file);
    const links=[...html.matchAll(/(?:src|href)="(\.\/[^\"<>]+)"/g)].map(m=>m[1]);
    for(let u of links){
      u=u.split("#")[0].split("?")[0];
      if(!u)continue;
      assert.ok(fs.existsSync(path.resolve(root,u)),file+": referência ausente "+u);
    }
  }
});
const {test}=require("node:test"),assert=require("node:assert/strict");
const {webcrypto}=require("node:crypto");
const {createClient:accounts}=require("../demo-auth.js");
const {createClient:agreements}=require("../portal-agreements.js");
const {createClient:planner}=require("../portal-student-plan.js");
function store(){const m=new Map();return{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
const bases=[
 {id:"salamanca",name:"Universidad de Salamanca",country:"Espanha",city:"Salamanca",field:"geral",
  origin:"https://unifor.br/dri/convenios",process:"https://internacional.usal.es/movilidad-in/",
  summary:{pt:"Informações para mobilidade"},steps:{pt:["Confirmar com a DRI","Consultar regras da USAL"]}},
 {id:"porto",name:"Universidade do Porto",country:"Portugal",city:"Porto",field:"tecnologia",
  origin:"https://unifor.br/dri/convenios",process:"https://www.up.pt/portal/en/study/mobility/study-at-uporto/",
  summary:{pt:"Regras de mobilidade"},steps:{pt:["Consultar DRI","Conferir instituição"]}}
];
const updated={name:"Universidade Demonstrativa",country:"Portugal",city:"Lisboa",field:"geral",
 description:"Referência fictícia para orientar a navegação.",stepsText:"Conferir edital vigente.\nConsultar coordenador do curso.",
 source:"https://unifor.br/dri/convenios",process:"https://www.up.pt/"};
async function env(){const storage=store(),a=accounts({storage,crypto:webcrypto});
 return {auth:a,client:agreements({storage}),planner:planner({storage}),student:await a.login({email:"aluno@demo.com",password:"Aluno@12345"}),
  teacher:await a.login({email:"docente@demo.com",password:"Docente@12345"}),
  manager:await a.login({email:"gestor@demo.com",password:"Gestor@12345"})};}
test("gestor cria, edita e exclui referência no próprio navegador, sem modificar base",async()=>{
 const {client,manager}=await env();
 assert.equal(client.list(bases).length,2);
 const id=client.save(manager,updated,bases);assert.match(id,/^demo-/);
 assert.equal(client.list(bases).length,3);
 assert.equal(client.list(bases).find(d=>d.id===id).name,"Universidade Demonstrativa");
 client.save(manager,{id,...updated,name:"Instituto Editado"},bases);
 assert.equal(client.list(bases).find(d=>d.id===id).name,"Instituto Editado");
 assert.equal(client.listAll(bases).find(d=>d.id===id).demoStatus,"adicionado");
 client.remove(manager,id,bases);
 assert.equal(client.list(bases).length,2);
});
test("gestor edita e oculta original somente no overlay e pode restaurar",async()=>{
 const {client,manager}=await env();
 const original=bases[0].name;
 client.save(manager,{id:"salamanca",...updated,name:"Salamanca (ajuste fictício)"},bases);
 assert.equal(client.list(bases)[0].name,"Salamanca (ajuste fictício)");
 assert.equal(bases[0].name,original);
 assert.equal(client.listAll(bases)[0].demoStatus,"editado");
 client.remove(manager,"salamanca",bases);
 assert.equal(client.list(bases).length,1);
 assert.equal(client.listAll(bases)[0].demoStatus,"oculto");
 client.restore(manager,"salamanca",bases);
 assert.equal(client.list(bases)[0].name,original);
});
test("aluno e docente não podem administrar ou ocultar instituições",async()=>{
 const {client,student,teacher}=await env();
 for(const user of [student,teacher,null]){
  assert.throws(()=>client.save(user,updated,bases),/exclusiva/);
  assert.throws(()=>client.remove(user,"porto",bases),/exclusiva/);
  assert.throws(()=>client.restore(user,"porto",bases),/exclusiva/);
  assert.throws(()=>client.reset(user),/exclusiva/);
 }
});
test("somente HTTPS válido e valores com limite podem ser salvos",async()=>{
 const {client,manager}=await env();
 assert.throws(()=>client.save(manager,{...updated,source:"javascript:alert(1)"},bases),/HTTPS/);
 assert.throws(()=>client.save(manager,{...updated,stepsText:"Só uma linha"},bases),/2 a 8 etapas/);
 assert.throws(()=>client.save(manager,{...updated,name:"X"},bases),/pelo menos 3/);
});
test("aluno tem planejamento por conta e gestor não acessa",async()=>{
 const {planner:plan,student,manager,teacher}=await env();
 assert.equal(plan.list(student).length,3);
 const id=plan.add(student,"Enviar currículo fictício","2027-06-20");
 plan.toggle(student,id,true);
 assert.equal(plan.list(student).find(x=>x.id===id).done,true);
 assert.equal(plan.list(student).find(x=>x.id===id).deadline,"2027-06-20");
 plan.remove(student,id);assert.equal(plan.list(student).length,3);
 assert.throws(()=>plan.add(manager,"Etapa não autorizada"),/Somente o aluno/);
 assert.throws(()=>plan.list(teacher),/Somente o aluno/);
});
test("scripts e rotas do portal preservam documentação enquanto oferecem gestão e planejamento",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const exp=fs.readFileSync(path.join(root,"experience.js"),"utf8");
 const comm=fs.readFileSync(path.join(root,"portal-communication.js"),"utf8");
 const ui=fs.readFileSync(path.join(root,"portal-administration.js"),"utf8");
 for(const file of ["portal-agreements.js","portal-administration.js","portal-student-plan.js","portal-role-dashboard.js"])
  assert.ok(html.includes('src="./'+file+'"'),file);
 for(const path of ["documentos","processo","programas","destinos","orientacoes","administracao"])
  assert.ok(exp.includes("case '"+path+"':"),path);
 assert.match(exp,/currentDestinations\(\)/);
 assert.match(exp,/verifiedDestinations/);
 assert.match(exp,/currentUniversities\(\)/);
 assert.match(ui,/auth\.restore\(\)/);
 assert.match(comm,/data-portal-admin/);
});

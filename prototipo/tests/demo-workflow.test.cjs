const {test}=require("node:test");
const assert=require("node:assert/strict");
const {webcrypto}=require("node:crypto");
const auth=require("../demo-auth.js");
const workflow=require("../demo-workflow.js");
function storage(){
 const m=new Map();
 return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
}
function fixture(){
 const store=storage();
 return {auth:auth.createClient({storage:store,crypto:webcrypto}),data:workflow.createClient({storage:store})};
}
test("amostras iniciais de duvidas e candidatura aparecem ao aluno",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 const issues=data.listTickets(student);
 assert.equal(issues.length,2);
 assert.ok(issues.some(x=>x.status==="respondido"&&x.messages.length===2));
 const apps=data.listApplications(student);
 assert.equal(apps.length,1);assert.equal(apps[0].status,"em_analise");
});
test("aluno envia uma duvida: docente responde apenas documentacao ou academico; gestor ve tudo",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 const academic=data.openTicket(student,{category:"academico",subject:"Aproveitamento de creditos",text:"Gostaria de saber sobre o processo de equivalencia."});
 const edital=data.openTicket(student,{category:"edital",subject:"Prazo do edital 2027",text:"Qual a fonte para conferir o prazo atualizado?"});
 const teacher=await auth.signInAs("docente");
 assert.ok(data.listTickets(teacher).some(x=>x.id===academic.id));
 assert.ok(!data.listTickets(teacher).some(x=>x.id===edital.id));
 assert.throws(()=>data.reply(teacher,edital.id,"Verifique o edital vigente"),/não disponível/);
 const answered=data.reply(teacher,academic.id,"Consulte a coordenação para avaliar o plano de disciplinas.");
 assert.equal(answered.status,"respondido");
 const manager=await auth.signInAs("gestor");
 assert.ok(data.listTickets(manager).some(x=>x.id===edital.id));
 data.reply(manager,edital.id,"Consulte a pagina de editais da DRI (exemplo ilustrativo).");
 data.setTicketStatus(manager,edital.id,"resolvido");
 const again=await auth.signInAs("aluno");
 assert.equal(data.listTickets(again).find(x=>x.id===academic.id).messages.length,2);
 assert.equal(data.listTickets(again).find(x=>x.id===edital.id).status,"resolvido");
 assert.throws(()=>data.setTicketStatus(again,academic.id,"resolvido"),/gestor demonstrativo/);
 assert.throws(()=>data.openTicket(manager,{subject:"Nao permitido",category:"edital",text:"Teste qualquer valor"}),/Somente alunos/);
});
test("docente registra parecer e gestor muda status da candidatura visivel ao aluno",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 const application=data.apply(student,{program:"Intercâmbio acadêmico",destination:"Universidade do Porto",motivation:"Estudar mobilidade e disciplinas afins."});
 const teacher=await auth.signInAs("docente");
 assert.ok(data.listApplications(teacher).some(a=>a.id===application.id));
 data.reviewApplication(teacher,application.id,"Plano sugerido para conferencia com o curso.");
 assert.throws(()=>data.updateApplication(teacher,application.id,"deferido_demo"),/gestores/);
 const manager=await auth.signInAs("gestor");
 data.updateApplication(manager,application.id,"ajuste_solicitado");
 const studentAgain=await auth.signInAs("aluno");
 const updated=data.listApplications(studentAgain).find(a=>a.id===application.id);
 assert.equal(updated.status,"ajuste_solicitado");
 assert.equal(updated.history.length,3);
 assert.throws(()=>data.reviewApplication(studentAgain,application.id,"texto de parecer nao permitido"),/docentes/);
});
test("injetar texto HTML como mensagem nao executa nada, e ha limite de tamanho",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 const entry=data.openTicket(student,{category:"documentacao",subject:"Pergunta sobre documentos",text:"<script>alert(1)</script>"});
 assert.equal(entry.messages[0].text,"<script>alert(1)</script>");
 assert.throws(()=>data.openTicket(student,{category:"documentacao",subject:"X",text:"Muito curta"}),/título/);
});
test("restaurar a demonstracao reinicia os exemplos compartilhados",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 data.openTicket(student,{category:"academico",subject:"Consulta ficticia de exemplo",text:"Texto suficiente para a pergunta teste."});
 assert.equal(data.listTickets(student).length,3);
 data.reset();
 assert.equal(data.listTickets(student).length,2);
 assert.equal(data.listApplications(student).length,1);
});

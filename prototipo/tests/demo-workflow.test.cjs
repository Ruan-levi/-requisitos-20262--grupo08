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
test("duvidas sao encaminhadas somente ao destinatario escolhido mesmo com assunto identico",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 const academic=data.openTicket(student,{recipientRole:"docente",category:"academico",subject:"Aproveitamento de creditos",text:"Gostaria de saber sobre o processo de equivalencia."});
 const edital=data.openTicket(student,{recipientRole:"gestor",category:"academico",subject:"Acompanhamento da candidatura",text:"Qual a fonte para conferir o andamento atualizado?"});
 const teacher=await auth.signInAs("docente");
 assert.ok(data.listTickets(teacher).some(x=>x.id===academic.id));
 assert.ok(!data.listTickets(teacher).some(x=>x.id===edital.id));
 assert.throws(()=>data.reply(teacher,edital.id,"Verifique o edital vigente"),/não disponível/);
 const answered=data.reply(teacher,academic.id,"Consulte a coordenação para avaliar o plano de disciplinas.");
 assert.equal(answered.status,"respondido");
 const manager=await auth.signInAs("gestor");
 assert.ok(data.listTickets(manager).some(x=>x.id===edital.id));
 assert.ok(!data.listTickets(manager).some(x=>x.id===academic.id));
 assert.throws(()=>data.reply(manager,academic.id,"Não sou destinatário"),/não disponível/);
 data.reply(manager,edital.id,"Consulte a equipe da gestão para conferir seu pedido fictício.");
 data.setTicketStatus(manager,edital.id,"resolvido");
 const again=await auth.signInAs("aluno");
 assert.equal(data.listTickets(again).find(x=>x.id===academic.id).messages.length,2);
 assert.equal(data.listTickets(again).find(x=>x.id===edital.id).status,"resolvido");
 assert.throws(()=>data.setTicketStatus(again,academic.id,"resolvido"),/docente ou gestor destinatário/);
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

test("mensagem sobre documentacao enviada ao gestor nao aparece no docente",async()=>{
 const {auth,data}=fixture(),student=await auth.login({email:"aluno@demo.com",password:"Aluno@12345"});
 const request=data.openTicket(student,{recipientRole:"gestor",category:"documentacao",
   subject:"Duvida de documentos para gestor",text:"Preciso de uma orientacao de gerenciamento da documentacao."});
 const doc=await auth.login({email:"docente@demo.com",password:"Docente@12345"});
 assert.ok(!data.listTickets(doc).some(t=>t.id===request.id));
 assert.throws(()=>data.reply(doc,request.id,"Resposta de quem nao recebeu"),/não disponível/);
 const manager=await auth.login({email:"gestor@demo.com",password:"Gestor@12345"});
 assert.ok(data.listTickets(manager).some(t=>t.id===request.id));
 data.reply(manager,request.id,"Consulte a area oficial da DRI, resposta demonstrativa.");
 const studentAgain=await auth.login({email:"aluno@demo.com",password:"Aluno@12345"});
 assert.match(data.listTickets(studentAgain).find(t=>t.id===request.id).messages[1].text,/DRI/);
});

test("somente o autor marca as respostas que abriu como lidas, sem alterar o andamento",async()=>{
 const {auth,data}=fixture(),student=await auth.signInAs("aluno");
 const ticket=data.listTickets(student).find(t=>t.id==="DUV-1001");
 assert.equal(ticket.studentReadThrough,undefined);
 const teacher=await auth.signInAs("docente");
 assert.throws(()=>data.markTicketRead(teacher,ticket.id,2),/Somente o aluno/);
 assert.throws(()=>data.markTicketRead({...student,id:"outro-aluno"},ticket.id,2),/não disponível/);
 data.reply(teacher,ticket.id,"Confira também o calendário de matrícula.");
 data.markTicketRead(student,ticket.id,ticket.messages.length);
 const partlyRead=data.listTickets(student).find(t=>t.id===ticket.id);
 assert.equal(partlyRead.studentReadThrough,2);
 assert.equal(partlyRead.messages.length,3);
 assert.equal(partlyRead.status,"respondido");
 assert.equal(data.listTickets(teacher).find(t=>t.id===ticket.id).updatedAt,partlyRead.updatedAt);
 data.markTicketRead(student,ticket.id,3);
 data.markTicketRead(student,ticket.id,2);
 assert.equal(data.listTickets(student).find(t=>t.id===ticket.id).studentReadThrough,3);
});

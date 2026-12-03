/* Fluxos simulados do Internacionaliza: dados fictícios partilhados entre perfis
 * no MESMO navegador. Não há backend, comunicação remota ou autorização real.
 */
(function(factory){
  const root=typeof window!=="undefined"?window:globalThis;
  const api=factory();
  root.PortalDemoWorkflow=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(function(){
  "use strict";
  const KEY="internacionaliza.demo.workflow.v1";
  const CATEGORY=["documentacao","academico","edital","outros"];
  const TICKET_STATUS=["aberto","em_atendimento","respondido","resolvido"];
  const APPLICATION_STATUS=["enviado","em_analise","ajuste_solicitado","deferido_demo","indeferido_demo"];
  const now=()=>new Date().toISOString();
  function initial(){
    return {
      tickets:[
        {id:"DUV-1001",authorId:"demo-aluno",authorName:"Marina Almeida",category:"documentacao",
          subject:"Documentos para estudar em Salamanca",recipientRole:"docente",status:"respondido",createdAt:"2026-11-25T10:00:00.000Z",
          updatedAt:"2026-11-26T14:00:00.000Z",messages:[
            {senderId:"demo-aluno",senderName:"Marina Almeida",senderRole:"aluno",text:"Quais documentos devo conferir antes de iniciar meu processo de mobilidade?",at:"2026-11-25T10:00:00.000Z"},
            {senderId:"demo-docente",senderName:"Prof. Rafael Costa",senderRole:"docente",text:"Confira o edital vigente, histórico acadêmico, idioma e orientações da DRI. Esta resposta é somente ilustrativa.",at:"2026-11-26T14:00:00.000Z"}
          ]},
        {id:"DUV-1002",authorId:"demo-aluno",authorName:"Marina Almeida",category:"academico",
          subject:"Aproveitamento de disciplinas",recipientRole:"gestor",status:"aberto",createdAt:"2026-11-28T09:00:00.000Z",
          updatedAt:"2026-11-28T09:00:00.000Z",messages:[
            {senderId:"demo-aluno",senderName:"Marina Almeida",senderRole:"aluno",text:"Como posso organizar uma consulta sobre equivalência de disciplinas?",at:"2026-11-28T09:00:00.000Z"}
          ]},
        {id:"DUV-1003",authorId:"demo-aluno-lucas",authorName:"Lucas Monteiro",
          category:"academico",recipientRole:"docente",subject:"Orientação para equivalência de disciplinas",
          status:"aberto",createdAt:"2026-11-29T08:00:00.000Z",updatedAt:"2026-11-29T08:00:00.000Z",
          messages:[{senderId:"demo-aluno-lucas",senderName:"Lucas Monteiro",senderRole:"aluno",
            text:"Professor, como comparar disciplinas estrangeiras com as matérias do meu curso?",
            at:"2026-11-29T08:00:00.000Z"}]}
      ],
      applications:[
        {id:"CAN-2001",authorId:"demo-aluno",authorName:"Marina Almeida",program:"Intercâmbio acadêmico",
          destination:"Universidad de Salamanca",motivation:"Tenho interesse em mobilidade acadêmica e planejamento de disciplinas.",
          status:"em_analise",createdAt:"2026-11-27T12:00:00.000Z",
          updatedAt:"2026-11-27T12:00:00.000Z",history:[
            {actor:"Marina Almeida",role:"aluno",text:"Manifestação de interesse demonstrativa enviada.",at:"2026-11-27T12:00:00.000Z"}
          ]}
      ]
    };
  }
  function createClient(options={}){
    const store=options.storage||(typeof localStorage!=="undefined"?localStorage:null);
    function getData(){
      if(!store)throw new Error("Ative o armazenamento do navegador para esta demonstração.");
      const raw=store.getItem(KEY);
      if(!raw){const data=initial();store.setItem(KEY,JSON.stringify(data));return data;}
      try{
        const data=JSON.parse(raw);
        if(!Array.isArray(data.tickets)||!Array.isArray(data.applications))throw Error("Formato inválido");
        return data;
      }catch(e){throw new Error("Os dados locais estão inválidos. Use a opção de reiniciar a demonstração.");}
    }
    function save(data){store.setItem(KEY,JSON.stringify(data));}
    function role(identity){
      if(!identity||!identity.id||!identity.demo)throw new Error("Entre em um perfil demonstrativo.");
      return identity.isDemoManager?"gestor":identity.role==="docente"?"docente":"aluno";
    }
    function uid(prefix){return prefix+"-"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2,12));}
    function safe(text,min,max,label){
      const value=typeof text==="string"?text.trim():"";
      if(value.length<min||value.length>max)throw new Error(label+" deve ter entre "+min+" e "+max+" caracteres.");
      return value;
    }
    function ticketVisible(identity,ticket){
      const r=role(identity);
      // A caixa de entrada é do destinatário escolhido pelo aluno.
      // O outro perfil não pode ler/responder a mensagem endereçada a terceiros.
      return (r==="gestor"&&ticket.recipientRole==="gestor")||
        (r==="docente"&&ticket.recipientRole==="docente")||
        (r==="aluno"&&ticket.authorId===identity.id);
    }
    function listTickets(identity){
      const data=getData();role(identity);
      return data.tickets.filter(t=>ticketVisible(identity,t)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    }
    function openTicket(identity,{subject,category,recipientRole,text}){
      if(role(identity)!=="aluno")throw new Error("Somente alunos enviam dúvidas neste protótipo.");
      if(!CATEGORY.includes(category))throw new Error("Assunto inválido.");
      const destination=recipientRole||(["academico","documentacao"].includes(category)?"docente":"gestor");
      if(!["docente","gestor"].includes(destination))throw new Error("Escolha Docente ou Gestor como destinatário.");
      const subjectSafe=safe(subject,5,100,"O título");
      const message=safe(text,10,1500,"A mensagem");
      const at=now(),data=getData();
      const item={id:uid("DUV"),authorId:identity.id,authorName:identity.name,category,recipientRole:destination,
        subject:subjectSafe,status:"aberto",createdAt:at,updatedAt:at,
        messages:[{senderId:identity.id,senderName:identity.name,senderRole:"aluno",text:message,at}]};
      data.tickets.unshift(item);save(data);return item;
    }
    function reply(identity,id,text){
      const data=getData(),ticket=data.tickets.find(t=>t.id===id);
      if(!ticket||!ticketVisible(identity,ticket))throw new Error("Atendimento não disponível para este perfil.");
      if(ticket.status==="resolvido"&&role(identity)==="aluno")throw new Error("O atendimento está encerrado.");
      const message=safe(text,3,1500,"A resposta"),at=now(),r=role(identity);
      ticket.messages.push({senderId:identity.id,senderName:identity.name,senderRole:r,text:message,at});
      ticket.status=r==="aluno"?"aberto":"respondido";
      ticket.updatedAt=at;save(data);return ticket;
    }
    function markTicketRead(identity,id,shownMessages){
      if(role(identity)!=="aluno")throw new Error("Somente o aluno pode marcar as próprias respostas como lidas.");
      const data=getData(),ticket=data.tickets.find(t=>t.id===id);
      if(!ticket||!ticketVisible(identity,ticket))throw new Error("Atendimento não disponível para este perfil.");
      const readThrough=Math.min(shownMessages,ticket.messages.length);
      if(Number.isSafeInteger(readThrough)&&readThrough>(ticket.studentReadThrough??0)){
        ticket.studentReadThrough=readThrough;
        save(data);
      }
    }
    function setTicketStatus(identity,id,status){
      if(!["gestor","docente"].includes(role(identity)))throw new Error("Somente o docente ou gestor destinatário organiza atendimentos.");
      if(!TICKET_STATUS.includes(status))throw new Error("Situação inválida.");
      const data=getData(),ticket=data.tickets.find(t=>t.id===id);
      if(!ticket||!ticketVisible(identity,ticket))throw new Error("Atendimento não disponível para este gestor.");
      ticket.status=status;ticket.updatedAt=now();save(data);return ticket;
    }
    function listApplications(identity){
      const r=role(identity);
      return getData().applications.filter(a=>r!=="aluno"||a.authorId===identity.id)
        .sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    }
    function apply(identity,{program,destination,motivation}){
      if(role(identity)!=="aluno")throw new Error("Somente o aluno cria interesse de candidatura.");
      const data=getData(),at=now();
      const item={id:uid("CAN"),authorId:identity.id,authorName:identity.name,
        program:safe(program,5,100,"A modalidade"),destination:safe(destination,4,100,"O destino"),
        motivation:safe(motivation,10,1000,"A justificativa"),status:"enviado",createdAt:at,updatedAt:at,
        history:[{actor:identity.name,role:"aluno",text:"Interesse de candidatura fictício registrado.",at}]};
      data.applications.unshift(item);save(data);return item;
    }
    function reviewApplication(identity,id,text){
      if(role(identity)!=="docente")throw new Error("Somente docentes demonstrativos registram parecer acadêmico.");
      const data=getData(),item=data.applications.find(a=>a.id===id);
      if(!item)throw new Error("Candidatura não encontrada.");
      const at=now();item.history.push({actor:identity.name,role:"docente",
        text:safe(text,10,800,"O parecer"),at});item.updatedAt=at;
      save(data);return item;
    }
    function updateApplication(identity,id,status){
      if(role(identity)!=="gestor")throw new Error("Somente gestores demonstrativos mudam o andamento.");
      if(!APPLICATION_STATUS.includes(status))throw new Error("Situação inválida.");
      const data=getData(),item=data.applications.find(a=>a.id===id);
      if(!item)throw new Error("Candidatura não encontrada.");
      item.status=status;item.updatedAt=now();
      item.history.push({actor:identity.name,role:"gestor",text:"Situação alterada para "+status+" (simulação).",at:item.updatedAt});
      save(data);return item;
    }
    function reset(){if(!store)throw new Error("Armazenamento indisponível.");store.removeItem(KEY);}
    return {listTickets,openTicket,reply,markTicketRead,setTicketStatus,listApplications,apply,reviewApplication,updateApplication,reset,
      ticketStatuses:TICKET_STATUS,applicationStatuses:APPLICATION_STATUS};
  }
  return {createClient};
});

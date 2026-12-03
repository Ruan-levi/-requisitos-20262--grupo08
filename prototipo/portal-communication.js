/* Aba Comunicação: o portal principal permanece público; os fluxos privados
 * são apenas simulação entre perfis no mesmo navegador, sem servidor remoto.
 * Mensagens sempre são renderizadas com textContent, nunca com HTML de usuário.
 */
(function(){
"use strict";
const auth=window.PortalDemoAuth.createClient();
const flow=window.PortalDemoWorkflow.createClient();
let current=null, feedback="";
const messageDate=new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short"});
const labels={
  aberto:"Aguardando resposta",em_atendimento:"Em atendimento",respondido:"Respondido",
  resolvido:"Resolvido",enviado:"Enviada",em_analise:"Em análise",
  ajuste_solicitado:"Ajustes solicitados",deferido_demo:"Deferida (simulação)",
  indeferido_demo:"Não deferida (simulação)",documentacao:"Documentação",
  academico:"Acadêmico",edital:"Editais e prazos",outros:"Outro assunto",
  docente:"Docente",gestor:"Gestor"
};
const tr=value=>labels[value]||String(value);
function role(user){return user?.isDemoManager?"gestor":user?.role==="docente"?"docente":"aluno";}
function el(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=String(text);
  return node;
}
function field(form,label,tag,options={}){
  const wrap=el("label","pc-field");
  wrap.append(el("span","",label));
  const input=el(tag,"");
  if(options.name)input.name=options.name;
  if(options.placeholder)input.placeholder=options.placeholder;
  if(options.minLength)input.minLength=options.minLength;
  if(options.maxLength)input.maxLength=options.maxLength;
  if(tag==="textarea")input.rows=options.rows||3;
  if(tag==="select")for(const [value,title]of options.values||[]){
    const option=el("option","",title);option.value=value;input.append(option);
  }
  if(options.required!==false)input.required=true;
  wrap.append(input);form.append(wrap);return input;
}
function action(label,fn){
  const btn=el("button","pc-button pc-button--secondary",label);btn.type="button";
  btn.addEventListener("click",async()=>{
    btn.disabled=true;
    try{await fn();await rerender();}catch(error){feedback=error.message;await rerender();}
  });return btn;
}
function notify(text){feedback=text;}
function card(title){const node=el("section","pc-card");node.append(el("h3","",title));return node;}
function messageLine(text){
 const notice=el("p","pc-notice",text);
 return notice;
}
function formError(form){
 const note=el("p","pc-form-error");
 note.setAttribute("role","alert");
 form.append(note);
 return note;
}
async function refreshHeader(){
  try{current=await auth.restore();}catch(_){current=null;}
  const logged=!!current;
  document.querySelectorAll("[data-portal-private]").forEach(a=>{a.hidden=!logged;});
  document.querySelectorAll("[data-portal-visitor]").forEach(panel=>{panel.hidden=logged;});
  document.querySelectorAll("[data-portal-account]").forEach(a=>{
    if(logged){
      a.textContent="Minha conta · "+(role(current)==="gestor"?"Gestor":role(current)==="docente"?"Docente":"Aluno");
      a.setAttribute("aria-label","Minha conta, perfil "+role(current));
    }else{
      const language=window.PortalSettings?.language||"pt";
      a.textContent=language==="en"?"Sign in / Register":language==="es"?"Entrar / Registrarse":"Entrar / Cadastrar";
      a.setAttribute("aria-label","Entrar ou criar conta");
    }
  });
  document.querySelectorAll("[data-portal-logout]").forEach(button=>{button.hidden=!logged;});
  document.querySelectorAll("[data-portal-admin]").forEach(link=>{link.hidden=!(logged&&role(current)==="gestor");});
  document.querySelectorAll("[data-portal-student]").forEach(link=>{link.hidden=!(logged&&role(current)==="aluno");});
  document.querySelectorAll("[data-portal-faculty]").forEach(link=>{link.hidden=!(logged&&role(current)==="docente");});
  return current;
}
async function logout(){
  await auth.logout();current=null;feedback="";
  await refreshHeader();
  location.hash="#inicio";
}
function hasUnreadReply(ticket){
  return ticket.messages.slice(ticket.studentReadThrough??0).some(msg=>msg.senderRole!=="aluno");
}
function entry(ticket,openTicketId,onRead){
  const student=role(current)==="aluno";
  const box=el("article","pc-ticket pc-request");
  const details=el("details","pc-ticket-disclosure");
  details.setAttribute("name","portal-requests");
  details.open=ticket.id===openTicketId;
  details.dataset.ticketId=ticket.id;
  const summary=el("summary","pc-request-summary");
  const title=el("span","pc-request-title");
  const party=student?"Para "+tr(ticket.recipientRole||"docente"):ticket.authorName;
  title.append(el("strong","",ticket.subject),el("small","",party+" · "+tr(ticket.category)));
  const badges=el("span","pc-request-badges");
  badges.append(el("span","pc-status",tr(ticket.status)));
  const unread=student&&hasUnreadReply(ticket);
  if(unread){
    const badge=el("span","pc-unread","Resposta nova");
    badges.append(badge);
    details.addEventListener("toggle",()=>{
      if(details.open&&details.isConnected&&badge.isConnected&&onRead(ticket))badge.remove();
    });
  }
  summary.append(title,badges,el("span","pc-request-chevron"));
  details.append(summary);
  const body=el("div","pc-request-body");
  const thread=el("div","pc-thread");
  for(const msg of ticket.messages){
    const bubble=el("div","pc-message"+(msg.senderRole==="aluno"?" pc-message--student":""));
    const meta=el("div","pc-message-meta");
    meta.append(el("strong","",msg.senderName+" · "+tr(msg.senderRole)));
    const timestamp=new Date(msg.at);
    if(Number.isFinite(timestamp.getTime())){
      const time=el("time","",messageDate.format(timestamp));
      time.dateTime=msg.at;
      meta.append(time);
    }
    bubble.append(meta);
    bubble.append(el("p","",msg.text));
    thread.append(bubble);
  }
  body.append(thread);
  if(ticket.status!=="resolvido"||role(current)==="gestor"){
    const form=el("form","pc-inline-form");
    const reply=field(form,"Responder nesta conversa","textarea",{minLength:3,maxLength:1500,rows:2,placeholder:"Escreva uma mensagem fictícia..."});
    const button=el("button","pc-button","Enviar resposta");button.type="submit";form.append(button);
    const error=formError(form);
    form.addEventListener("submit",async event=>{
      event.preventDefault();button.disabled=true;
      try{flow.reply(current,ticket.id,reply.value);}
      catch(e){error.textContent=e.message;button.disabled=false;return;}
      notify("Resposta enviada.");
      await rerender(ticket.id);
    });
    body.append(form);
  }else{
    body.append(messageLine("Este atendimento foi encerrado."));
  }
  if(role(current)==="gestor"||role(current)==="docente"){
    const group=el("div","pc-controls"),select=el("select","");
    select.setAttribute("aria-label","Situação do atendimento "+ticket.id);
    for(const value of flow.ticketStatuses){const o=el("option","",tr(value));o.value=value;select.append(o);}
    select.value=ticket.status;
    group.append(select,action("Atualizar situação",()=>{
      flow.setTicketStatus(current,ticket.id,select.value);notify("Atendimento atualizado (simulação).");
    }));
    body.append(group);
  }
  details.append(body);
  box.append(details);
  return box;
}
function application(item){
  const box=el("article","pc-ticket");
  const top=el("div","pc-ticket-head");
  top.append(el("strong","",item.program+" · "+item.destination),el("span","pc-status",tr(item.status)));
  box.append(top,el("p","pc-meta",item.id+" · Aluno: "+item.authorName),
    el("p","",item.motivation));
  const history=el("div","pc-history");
  for(const entry of item.history)history.append(el("p","",entry.actor+": "+entry.text));
  box.append(history);
  if(role(current)==="docente"){
    const f=el("form","pc-inline-form");
    const input=field(f,"Parecer acadêmico orientativo","textarea",{minLength:10,maxLength:800});
    const button=el("button","pc-button","Registrar parecer");button.type="submit";f.append(button);
    f.addEventListener("submit",async e=>{e.preventDefault();
      try{flow.reviewApplication(current,item.id,input.value);notify("Parecer registrado (simulação).");}
      catch(error){notify(error.message);}await rerender();
    });box.append(f);
  }
  if(role(current)==="gestor"){
    const group=el("div","pc-controls"),select=el("select","");
    select.setAttribute("aria-label","Atualizar a candidatura "+item.id);
    for(const value of flow.applicationStatuses){const o=el("option","",tr(value));o.value=value;select.append(o);}
    select.value=item.status;group.append(select,action("Atualizar candidatura",()=>{
      flow.updateApplication(current,item.id,select.value);notify("Candidatura atualizada (simulação).");
    }));box.append(group);
  }
  return box;
}
function addList(box,items,create,emptyText){
  if(!items.length){box.append(messageLine(emptyText));return;}
  for(const item of items)box.append(create(item));
}
function requestForm(){
 const ask=card("Novo pedido");
 ask.classList.add("pc-request-compose");
 ask.append(messageLine("Escolha quem pode ajudar e descreva seu pedido."));
 const f=el("form","pc-form");
 const to=field(f,"Enviar para","select",{values:[["docente","Docente / professor"],["gestor","Gestor / atendimento"]]});
 const category=field(f,"Categoria","select",{values:[["documentacao","Documentação"],["academico","Disciplinas / acadêmico"],["edital","Editais e prazos"],["outros","Outro assunto"]]});
 const subject=field(f,"Assunto","input",{minLength:5,maxLength:100,placeholder:"Ex.: documentos para Salamanca"});
 const text=field(f,"Mensagem","textarea",{minLength:10,maxLength:1500,rows:4,placeholder:"Descreva seu pedido fictício"});
 const submit=el("button","pc-button","Enviar pedido");submit.type="submit";f.append(submit);
 const error=formError(f);
 f.addEventListener("submit",async e=>{e.preventDefault();submit.disabled=true;
   let ticket;
   try{ticket=flow.openTicket(current,{recipientRole:to.value,category:category.value,subject:subject.value,text:text.value});}
   catch(e){error.textContent=e.message;submit.disabled=false;return;}
   notify("Pedido enviado. Acompanhe o andamento em Meus pedidos.");
   await rerender(ticket.id);
 });
 ask.append(f);
 return ask;
}
function inbox(user,openTicketId){
 const student=role(user)==="aluno";
 const box=card(student?"Meus pedidos":"Pedidos recebidos");
 box.id="messagesInbox";
 box.classList.add("pc-inbox");
 const overview=el("p","pc-notice");
 const alert=el("p","pc-form-error");alert.setAttribute("role","alert");
 box.append(overview,alert);
 const filters=el("div","pc-inbox-filters");
 const search=el("input");search.type="search";search.placeholder="Buscar aluno, assunto ou mensagem";
 search.setAttribute("aria-label","Pesquisar conversas");
 const status=el("select");status.setAttribute("aria-label","Filtrar conversas por situação");
 for(const [value,label]of [["all","Todas as situações"],...flow.ticketStatuses.map(value=>[value,tr(value)])]){
   const option=el("option","",label);option.value=value;status.append(option);
 }
 filters.append(search,status);
 const list=el("div","pc-request-list");
 list.id="messagesInboxResults";
 const items=flow.listTickets(user);
 const showUnreadCount=()=>{
   const count=items.filter(hasUnreadReply).length;
   overview.textContent=count===0?"Nenhuma resposta nova":count===1?"1 pedido com resposta nova":count+" pedidos com respostas novas";
 };
 const onRead=ticket=>{
   try{flow.markTicketRead(user,ticket.id,ticket.messages.length);}
   catch(error){alert.textContent=error.message;return false;}
   ticket.studentReadThrough=ticket.messages.length;
   showUnreadCount();
   return true;
 };
 function paint(selectedId){
   list.replaceChildren();
   const q=search.value.toLocaleLowerCase("pt-BR").trim();
   const rows=items.filter(ticket=>(status.value==="all"||ticket.status===status.value)&&
     (!q||[ticket.subject,ticket.authorName,tr(ticket.category),...ticket.messages.map(msg=>msg.text)]
       .join(" ").toLocaleLowerCase("pt-BR").includes(q)));
   const empty=items.length?"Nenhum pedido encontrado para este filtro.":student?"Seus pedidos enviados vão aparecer aqui.":"Ainda não há pedidos para este perfil.";
   addList(list,rows,ticket=>entry(ticket,selectedId,onRead),empty);
 }
 search.addEventListener("input",()=>paint());status.addEventListener("change",()=>paint());
 if(student)showUnreadCount();
 else{
   const waiting=items.filter(ticket=>["aberto","em_atendimento"].includes(ticket.status)).length;
   overview.textContent=items.length+" pedidos · "+waiting+" aguardando atendimento";
 }
 paint(openTicketId);
 box.append(filters,list);
 return box;
}
function renderApplications(root){
 const box=card(role(current)==="docente"?"Pareceres acadêmicos":"Gestão de candidaturas fictícias");
 addList(box,flow.listApplications(current),application,"Nenhuma candidatura fictícia registrada.");
 root.append(box);
}
let mount=null;
async function rerender(focusTicketId){if(mount)await render(mount,focusTicketId);}
async function render(container,focusTicketId){
 mount=container;
 const openTicketId=focusTicketId||container.querySelector(".pc-ticket-disclosure[open]")?.dataset.ticketId;
 const user=await refreshHeader();
 container.replaceChildren();
 if(!user){
   const box=card("Você está na área de visitante");
   box.append(messageLine("Para enviar pedidos e acompanhar respostas, entre com uma conta de aluno. Docentes e gestores acessam suas caixas pelo mesmo login."));
   const a=el("a","pc-button","Entrar no portal");a.href="./conta.html";
   const b=el("a","pc-button pc-button--secondary","Voltar à consulta pública");b.href="#/painel";
   const links=el("div","pc-controls");links.append(a,b);box.append(links);container.append(box);return;
 }
 const r=role(user);
 const heading=el("div","pc-heading");
 heading.append(el("span","pc-eyebrow",r==="aluno"?"ÁREA DO ALUNO":"ÁREA DE COMUNICAÇÃO · DEMONSTRAÇÃO"),
   el("h2","",r==="aluno"?"Portal de mensagens do aluno":r==="docente"?"Atendimento do docente":"Central de atendimento do gestor"),
   el("p","",r==="aluno"?"Envie pedidos a docentes ou gestores e acompanhe as respostas na sua caixa.":r==="docente"?"Responda aos pedidos encaminhados aos docentes e registre pareceres.":"Responda aos pedidos encaminhados à gestão e acompanhe candidaturas."));
 const hint=el("p","pc-alert","Simulação acadêmica: dados fictícios armazenados somente neste navegador. Não há servidor remoto ou contato real com a DRI.");
 heading.append(hint);container.append(heading);
 if(feedback){const status=el("p","pc-feedback",feedback);status.setAttribute("role","status");container.append(status);}
 try{
   const tickets=inbox(user,openTicketId);
   if(r==="aluno"){
     const workspace=el("div","pc-request-workspace");
     workspace.append(requestForm(),tickets);
     container.append(workspace);
     const shortcut=el("div","pc-message-shortcut");
     shortcut.append(messageLine("Para acompanhar seu planejamento e suas candidaturas, acesse Meu Intercâmbio."));
     const link=el("a","pc-button pc-button--secondary","Abrir Meu Intercâmbio");
     link.href="#/meu-intercambio";
     shortcut.append(link);container.append(shortcut);
   }else{
     container.append(tickets);
     window.PortalRoleDashboard?.render(container,user,text=>{notify(text);rerender();});
     renderApplications(container);
   }
   if(focusTicketId)tickets.querySelector(".pc-ticket-disclosure[open] summary")?.focus();
   if(r==="gestor"){
     const note=el("p","pc-note","Para editar convênios demonstrativos, abra Administração. Para editar comunicados, abra Minha conta.");
     container.append(note);
   }
 }catch(error){container.append(el("p","pc-feedback",error.message));}
}
window.PortalCommunication={render,refreshHeader,get current(){return current;}};
document.addEventListener("DOMContentLoaded",()=>{
 refreshHeader();
 document.querySelectorAll("[data-portal-logout]").forEach(b=>b.addEventListener("click",logout));
});
window.addEventListener("portal:language",()=>{refreshHeader();});
})();

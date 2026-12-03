/* Aba Comunicação: o portal principal permanece público; os fluxos privados
 * são apenas simulação entre perfis no mesmo navegador, sem servidor remoto.
 * Mensagens sempre são renderizadas com textContent, nunca com HTML de usuário.
 */
(function(){
"use strict";
const auth=window.PortalDemoAuth.createClient();
const flow=window.PortalDemoWorkflow.createClient();
let current=null, feedback="";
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
async function refreshHeader(){
  try{current=await auth.restore();}catch(_){current=null;}
  const logged=!!current;
  document.querySelectorAll("[data-portal-private]").forEach(a=>{a.hidden=!logged;});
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
function entry(ticket){
  const box=el("article","pc-ticket");
  const top=el("div","pc-ticket-head");
  top.append(el("strong","",ticket.subject),el("span","pc-status",tr(ticket.status)));
  box.append(top);
  box.append(el("p","pc-meta",ticket.id+" · "+tr(ticket.category)+" · Para: "+tr(ticket.recipientRole||"docente")+" · Aluno: "+ticket.authorName));
  const thread=el("div","pc-thread");
  for(const msg of ticket.messages){
    const bubble=el("div","pc-message"+(msg.senderRole==="aluno"?" pc-message--student":""));
    bubble.append(el("strong","",msg.senderName+" ("+tr(msg.senderRole)+")"));
    bubble.append(el("p","",msg.text));
    thread.append(bubble);
  }
  box.append(thread);
  if(ticket.status!=="resolvido"||role(current)==="gestor"){
    const form=el("form","pc-inline-form");
    const reply=field(form,"Responder nesta conversa","textarea",{minLength:3,maxLength:1500,rows:2,placeholder:"Escreva uma mensagem fictícia..."});
    const button=el("button","pc-button","Enviar resposta");button.type="submit";form.append(button);
    form.addEventListener("submit",async event=>{
      event.preventDefault();button.disabled=true;
      try{flow.reply(current,ticket.id,reply.value);notify("Resposta registrada no mesmo navegador.");}
      catch(e){notify(e.message);}
      await rerender();
    });
    box.append(form);
  }
  if(role(current)==="gestor"||role(current)==="docente"){
    const group=el("div","pc-controls"),select=el("select","");
    select.setAttribute("aria-label","Situação do atendimento "+ticket.id);
    for(const value of flow.ticketStatuses){const o=el("option","",tr(value));o.value=value;select.append(o);}
    select.value=ticket.status;
    group.append(select,action("Atualizar situação",()=>{
      flow.setTicketStatus(current,ticket.id,select.value);notify("Atendimento atualizado (simulação).");
    }));
    box.append(group);
  }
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
function studentView(root){
 const grid=el("div","pc-grid");
 const ask=card("Enviar uma dúvida");
 ask.append(messageLine("Escolha quem deve receber sua mensagem. Ela aparecerá somente na caixa do destinatário selecionado, neste navegador."));
 const f=el("form","pc-form");
 const to=field(f,"Enviar para","select",{values:[["docente","Docente / professor"],["gestor","Gestor / atendimento"]]});
 const category=field(f,"Assunto","select",{values:[["documentacao","Documentação"],["academico","Disciplinas / acadêmico"],["edital","Editais e prazos"],["outros","Outras dúvidas"]]});
 const subject=field(f,"Título da dúvida","input",{minLength:5,maxLength:100,placeholder:"Ex.: documentos para Salamanca"});
 const text=field(f,"Mensagem","textarea",{minLength:10,maxLength:1500,placeholder:"Escreva sua dúvida fictícia..."});
 const submit=el("button","pc-button","Enviar mensagem");submit.type="submit";f.append(submit);
 f.addEventListener("submit",async e=>{e.preventDefault();submit.disabled=true;
   try{flow.openTicket(current,{recipientRole:to.value,category:category.value,subject:subject.value,text:text.value});notify("Mensagem encaminhada ao "+tr(to.value)+". Troque de conta para visualizar a caixa de entrada.");}
   catch(error){notify(error.message);}
   await rerender();
 });
 ask.append(f);grid.append(ask);
 root.append(grid);
 const shortcut=el("div","pc-message-shortcut");
 shortcut.append(el("p","pc-notice","Quer salvar destinos, comparar universidades ou acompanhar uma candidatura? Essas funções agora estão organizadas em Meu Intercâmbio."));
 const a=el("a","pc-button pc-button--secondary","Abrir Meu Intercâmbio");a.href="#/meu-intercambio";shortcut.append(a);
 root.append(shortcut);
}
function renderTickets(root){
 const r=role(current),box=card(r==="aluno"?"Minhas conversas":r==="docente"?"Caixa de entrada docente":"Caixa de entrada da gestão");
 box.id="messagesInbox";
 const items=flow.listTickets(current);
 const waiting=items.filter(t=>["aberto","em_atendimento"].includes(t.status)).length;
 const summary=el("div","pc-inbox-header");
 summary.append(el("p","pc-meta",items.length+" conversa(s) · "+waiting+" aguardando atendimento"));
 box.append(summary);
 const filters=el("div","pc-inbox-filters");
 const search=el("input");search.type="search";search.placeholder="Buscar aluno, assunto ou mensagem";
 search.setAttribute("aria-label","Pesquisar conversas");
 const status=el("select");status.setAttribute("aria-label","Filtrar conversas por situação");
 for(const [value,label]of [["all","Todas as situações"],["aberto","Aguardando resposta"],["em_atendimento","Em atendimento"],["respondido","Respondido"],["resolvido","Resolvido"]]){
   const option=el("option","",label);option.value=value;status.append(option);
 }
 filters.append(search,status);box.append(filters);
 const result=el("div","pc-inbox-results");result.id="messagesInboxResults";box.append(result);
 function paint(){
   result.replaceChildren();
   const q=search.value.toLocaleLowerCase("pt-BR").trim();
   const rows=items.filter(t=>(status.value==="all"||t.status===status.value)&&
     (!q||(t.subject+" "+t.authorName+" "+t.category+" "+t.messages.map(m=>m.text).join(" ")).toLocaleLowerCase("pt-BR").includes(q)));
   addList(result,rows,entry,"Nenhuma conversa encontrada para este filtro.");
 }
 search.addEventListener("input",paint);status.addEventListener("change",paint);
 paint();root.append(box);
}
function renderApplications(root){
 const box=card(role(current)==="aluno"?"Acompanhamento da minha candidatura":role(current)==="docente"?"Pareceres acadêmicos":"Gestão de candidaturas fictícias");
 addList(box,flow.listApplications(current),application,"Nenhuma candidatura fictícia registrada.");
 root.append(box);
}
let mount=null;
async function rerender(){if(mount)await render(mount);}
async function render(container){
 mount=container;
 const user=await refreshHeader();
 container.replaceChildren();
 if(!user){
   const box=card("Faça login para acessar a Comunicação");
   box.append(messageLine("O portal público permanece aberto a visitantes. Para mensagens e atendimentos, entre usando um dos três cadastros fictícios."));
   const a=el("a","pc-button","Entrar ou cadastrar");a.href="./conta.html";box.append(a);container.append(box);return;
 }
 const r=role(user);
 const heading=el("div","pc-heading");
 heading.append(el("span","pc-eyebrow","ÁREA DE COMUNICAÇÃO · DEMONSTRAÇÃO"),
   el("h2","",r==="aluno"?"Portal de mensagens do aluno":r==="docente"?"Atendimento do docente":"Central de atendimento do gestor"),
   el("p","",r==="aluno"?"Envie dúvidas e acompanhe as respostas recebidas.":r==="docente"?"Responda às mensagens destinadas aos docentes e registre pareceres.":"Responda às mensagens encaminhadas à gestão e acompanhe candidaturas."));
 const hint=el("p","pc-alert","Simulação acadêmica: dados fictícios armazenados somente neste navegador. Não há servidor remoto ou contato real com a DRI.");
 heading.append(hint);container.append(heading);
 if(feedback){const status=el("p","pc-feedback",feedback);status.setAttribute("role","status");container.append(status);}
 try{
   if(r==="aluno")studentView(container);
   if(r!=="aluno")window.PortalRoleDashboard?.render(container,user,text=>{notify(text);rerender();});
   renderTickets(container);
   if(r!=="aluno")renderApplications(container);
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
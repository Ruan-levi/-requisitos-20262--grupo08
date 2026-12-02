/* Interface dos processos acadêmicos simulados: sem rede, sem backend.
 * Não renderizar mensagens de usuários via innerHTML.
 */
(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 const data=window.PortalDemoWorkflow.createClient();
 let identity=null;
 const names={
   aberto:"Aguardando resposta",em_atendimento:"Em atendimento",
   respondido:"Respondido",resolvido:"Resolvido",
   enviado:"Enviada (simulação)",em_analise:"Em análise",
   ajuste_solicitado:"Ajustes solicitados",deferido_demo:"Deferida na simulação",
   indeferido_demo:"Não deferida na simulação",
   academico:"Acadêmico",documentacao:"Documentação",edital:"Editais",outros:"Outras dúvidas"
 };
 const text=v=>names[v]||v;
 function elt(tag,css,content){
   const element=document.createElement(tag);
   if(css)element.className=css;
   if(content!==undefined)element.textContent=String(content);
   return element;
 }
 function button(label,action,css="secondary"){
   const b=elt("button",css,label);b.type="button";
   b.addEventListener("click",async()=>{
     b.disabled=true;
     try{await action();await render(identity);}
     catch(e){notify(e.message,true);}
     finally{b.disabled=false;}
   });
   return b;
 }
 function notify(message,error=false){
   const box=$("workflowStatus");
   box.textContent=message;
   box.classList.toggle("error",error);
   box.hidden=false;
 }
 function clear(container){container.replaceChildren();}
 function empty(container,txt){container.append(elt("p","workflow-empty",txt));}
 function headingLine(title,status){
   const row=elt("div","workflow-card-head");
   row.append(elt("strong","",title),elt("span","workflow-pill",text(status)));
   return row;
 }
 function transcript(ticket){
   const log=elt("div","workflow-thread");
   for(const msg of ticket.messages){
     const block=elt("div","workflow-bubble "+(msg.senderRole==="aluno"?"workflow-bubble-user":"workflow-bubble-team"));
     block.append(elt("small","",msg.senderName+" · "+(msg.senderRole==="aluno"?"Aluno":msg.senderRole==="docente"?"Docente":"Gestor")));
     block.append(elt("p","",msg.text));
     log.append(block);
   }
   return log;
 }
 function replyArea(ticket,container){
   if(ticket.status==="resolvido"&&!identity.isDemoManager){return;}
   const form=elt("form","workflow-inline-form");
   const area=elt("textarea");area.rows=2;area.maxLength=1500;area.minLength=3;area.required=true;
   area.placeholder=identity.isDemoManager?"Responder ou orientar o aluno":"Escreva sua mensagem neste atendimento";
   area.setAttribute("aria-label","Mensagem para "+ticket.subject);
   const submit=elt("button","secondary","Enviar mensagem");submit.type="submit";
   form.append(area,submit);
   form.addEventListener("submit",async ev=>{
     ev.preventDefault();submit.disabled=true;
     try{data.reply(identity,ticket.id,area.value);notify("Mensagem registrada nesta demonstração local.");await render(identity);}
     catch(e){notify(e.message,true);}finally{submit.disabled=false;}
   });
   container.append(form);
 }
 function tickets(containerId,items,isManager=false){
   const root=$(containerId);clear(root);
   if(!items.length){empty(root,"Nenhum atendimento disponível para este perfil.");return;}
   for(const item of items){
     const card=elt("article","workflow-card");
     card.append(headingLine(item.subject,item.status));
     card.append(elt("p","workflow-meta",item.id+" · "+text(item.category)+" · Solicitante: "+item.authorName));
     card.append(transcript(item));
     replyArea(item,card);
     if(isManager){
       const row=elt("div","workflow-controls");
       const select=elt("select");select.setAttribute("aria-label","Situação do atendimento "+item.id);
       for(const status of data.ticketStatuses){const opt=elt("option","",text(status));opt.value=status;select.append(opt);}
       select.value=item.status;
       row.append(select,button("Atualizar situação",()=>{data.setTicketStatus(identity,item.id,select.value);notify("Atendimento atualizado no protótipo.");}));
       card.append(row);
     }
     root.append(card);
   }
 }
 function applications(containerId,items,role){
   const root=$(containerId);clear(root);
   if(!items.length){empty(root,"Nenhuma manifestação de interesse registrada.");return;}
   for(const item of items){
     const card=elt("article","workflow-card");
     card.append(headingLine(item.program+" · "+item.destination,item.status));
     card.append(elt("p","workflow-meta",item.id+" · Aluno: "+item.authorName));
     card.append(elt("p","",item.motivation));
     const history=elt("div","workflow-history");
     for(const event of item.history){history.append(elt("p","",event.actor+": "+event.text));}
     card.append(history);
     if(role==="docente"){
       const form=elt("form","workflow-inline-form");
       const area=elt("textarea");area.required=true;area.minLength=10;area.maxLength=800;area.rows=2;
       area.placeholder="Parecer acadêmico orientativo (sem aprovação real)";
       area.setAttribute("aria-label","Parecer para "+item.id);
       const submit=elt("button","secondary","Registrar parecer demonstrativo");submit.type="submit";
       form.append(area,submit);
       form.addEventListener("submit",async ev=>{
         ev.preventDefault();submit.disabled=true;
         try{data.reviewApplication(identity,item.id,area.value);notify("Parecer acadêmico registrado.");await render(identity);}
         catch(e){notify(e.message,true);}finally{submit.disabled=false;}
       });
       card.append(form);
     }
     if(role==="gestor"){
       const row=elt("div","workflow-controls"),select=elt("select");
       select.setAttribute("aria-label","Situação da candidatura "+item.id);
       for(const status of data.applicationStatuses){const opt=elt("option","",text(status));opt.value=status;select.append(opt);}
       select.value=item.status;
       row.append(select,button("Atualizar candidatura",()=>{data.updateApplication(identity,item.id,select.value);notify("Andamento atualizado na demonstração.");}));
       card.append(row);
     }
     root.append(card);
   }
 }
 async function render(user){
   identity=user;
   const r=!user?null:user.isDemoManager?"gestor":user.role==="docente"?"docente":"aluno";
   $("studentWorkspace").hidden=r!=="aluno";
   $("facultyWorkspace").hidden=r!=="docente";
   $("managerWorkspace").hidden=r!=="gestor";
   if(!user)return;
   try{
     if(r==="aluno"){
       tickets("studentTickets",data.listTickets(user));
       applications("studentApplications",data.listApplications(user),r);
     }else if(r==="docente"){
       tickets("facultyTickets",data.listTickets(user));
       applications("facultyApplications",data.listApplications(user),r);
     }else{
       tickets("managerTickets",data.listTickets(user),true);
       applications("managerApplications",data.listApplications(user),r);
     }
   }catch(e){notify(e.message,true);}
 }
 $("studentQuestionForm").addEventListener("submit",async e=>{
   e.preventDefault();const form=e.currentTarget;
   try{
     data.openTicket(identity,{subject:$("questionSubject").value,category:$("questionCategory").value,text:$("questionBody").value});
     form.reset();notify("Dúvida enviada. Troque para docente ou gestor para responder.");await render(identity);
   }catch(err){notify(err.message,true);}
 });
 $("studentApplicationForm").addEventListener("submit",async e=>{
   e.preventDefault();const form=e.currentTarget;
   try{
     data.apply(identity,{program:$("applicationProgram").value,destination:$("applicationDestination").value,motivation:$("applicationMotivation").value});
     form.reset();notify("Interesse registrado. Gestor e docente podem acompanhar a simulação.");await render(identity);
   }catch(err){notify(err.message,true);}
 });
 $("resetWorkflow").addEventListener("click",async()=>{
   if(!window.confirm("Restaurar as dúvidas e candidaturas fictícias iniciais deste navegador?"))return;
   data.reset();notify("Exemplos fictícios restaurados.");await render(identity);
 });
 window.PortalDemoWorkflowUI={render};
})();

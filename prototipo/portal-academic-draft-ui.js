/* Interface da fila de sugestões acadêmicas fictícias entre docente e gestor. */
(function(){
"use strict";
const drafts=window.PortalAcademicDrafts.createClient(),auth=window.PortalDemoAuth.createClient();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const action=(text,callback,style="ps-action ps-action--light")=>{
 const b=el("button",style,text);b.type="button";
 b.addEventListener("click",async()=>{b.disabled=true;try{await callback();}catch(e){alertText(e.message);}finally{b.disabled=false;}});return b;
};
let statusFn=()=>{};
function alertText(message){statusFn(message);}
function heading(text,description){
 const section=el("section","ps-panel ps-drafts");
 section.append(el("h3","",text),el("p","ps-muted",description));return section;
}
function showNotice(host,msg){
 if(!msg)return;
 const p=el("p","ps-flash",msg);p.setAttribute("role","status");host.append(p);
}
let teacherStatus="",managerStatus="";
function renderTeacher(container,user){
 const section=heading("Orientações para revisão","Prepare sugestões acadêmicas para análise do gestor demonstrativo. Isso não cria documento oficial ou publicação automática.");
 section.id="facultyDrafts";
 if(user?.role!=="docente"||user?.isDemoManager){container.append(section);return;}
 let editingId=null;
 const form=el("form","ps-interest-form");form.id="facultyDraftForm";
 function field(title,tag,min,max){
   const label=el("label","ps-field"),input=el(tag);
   label.append(el("span","",title));input.required=true;
   if(tag==="textarea")input.rows=4;
   if(min)input.minLength=min;if(max)input.maxLength=max;
   label.append(input);form.append(label);return input;
 }
 const name=field("Título da orientação","input",5,130);name.type="text";
 const body=field("Orientação acadêmica de exemplo","textarea",15,2500);
 const url=field("Link de referência HTTPS (para conferência)","input",0,480);url.type="url";
 const submit=el("button","ps-action","Registrar sugestão");submit.type="submit";form.append(submit);
 const list=el("div","ps-inbox-list");list.id="facultyDraftList";
 const status=el("div","");
 function repaint(){
  statusFn=message=>{teacherStatus=message;repaint();};
  list.replaceChildren();status.replaceChildren();
  showNotice(status,teacherStatus);
  const items=drafts.list(user);
  if(!items.length)list.append(el("p","ps-empty","Nenhuma orientação sugerida ainda."));
  for(const item of items){
    const row=el("article","ps-inbox-item");
    const top=el("div","ps-interest-head");
    top.append(el("strong","",item.title),el("span","ps-status",item.status==="pendente"?"Aguardando revisão":item.status==="aprovado"?"Enviado ao editorial":"Devolvido para ajustes"));
    row.append(top,el("p","ps-preview",item.body),el("p","ps-muted","Referência: "+(item.sourceUrl||"Não informada")));
    if(item.status==="pendente"){
      const tools=el("div","ps-shortcuts");
      tools.append(action("Editar",()=>{
        editingId=item.id;name.value=item.title;body.value=item.body;url.value=item.sourceUrl||"";
        submit.textContent="Salvar alterações";form.scrollIntoView({block:"start"});
      }));
      tools.append(action("Excluir",()=>{
        if(!window.confirm("Excluir sua sugestão fictícia?"))return;
        drafts.remove(user,item.id);teacherStatus="Sugestão removida.";repaint();
      }));row.append(tools);
    }
    list.append(row);
  }
 }
 form.addEventListener("submit",e=>{
  e.preventDefault();
  try{
   const values={title:name.value,body:body.value,sourceUrl:url.value};
   if(editingId)drafts.update(user,editingId,values);else drafts.add(user,values);
   teacherStatus=editingId?"Sugestão atualizada.":"Sugestão enviada à fila fictícia da gestão.";
   editingId=null;form.reset();submit.textContent="Registrar sugestão";
  }catch(error){teacherStatus=error.message;}
  repaint();
 });
 section.append(form,status,list);container.append(section);repaint();
}
function renderManager(container,user){
 if(!user?.isDemoManager)return;
 const section=heading("Orientações acadêmicas recebidas","Sugestões de docentes podem ser devolvidas ou convertidas em rascunhos editoriais, sem publicação automática.");
 section.id="managerAcademicDrafts";
 const status=el("div",""),list=el("div","ps-inbox-list");list.id="managerDraftList";
 function repaint(){
  statusFn=message=>{managerStatus=message;repaint();};
  status.replaceChildren();list.replaceChildren();showNotice(status,managerStatus);
  const entries=drafts.list(user);
  if(!entries.length)list.append(el("p","ps-empty","Nenhuma sugestão acadêmica recebida."));
  for(const item of entries){
   const row=el("article","ps-inbox-item");
   const top=el("div","ps-interest-head");
   top.append(el("strong","",item.title),el("span","ps-status",item.status==="pendente"?"Para revisão":item.status==="aprovado"?"Rascunho criado":"Devolvido"));
   row.append(top,el("p","ps-muted","Docente: "+item.authorName),el("p","ps-preview",item.body));
   if(item.status!=="aprovado"){
     const actions=el("div","ps-shortcuts");
     actions.append(action("Converter em rascunho editorial",async()=>{
       if(!item.sourceUrl)throw Error("A sugestão precisa de uma fonte HTTPS para o editorial.");
       await auth.restore();
       await auth.createEditorial({title:item.title,body:item.body,sourceUrl:item.sourceUrl,kind:"orientacao",status:"rascunho"});
       drafts.review(user,item.id,"aprovado");managerStatus="Rascunho criado na gestão editorial. Ainda não foi publicado.";
       repaint();
     }));
     if(item.status==="pendente")actions.append(action("Devolver ao docente",()=>{
       drafts.review(user,item.id,"devolvido");managerStatus="Sugestão devolvida para revisão.";repaint();
     }));
     row.append(actions);
   }
   list.append(row);
  }
 }
 section.append(status,list);container.append(section);repaint();
}
window.PortalAcademicDraftUI={renderTeacher,renderManager};
})();
/* Componentes extras dos perfis, montados na aba Comunicação.
 * O visitante mantém acesso às informações públicas; nada é transmitido remotamente.
 */
(function(){
"use strict";
const tasks=window.PortalStudentPlan.createClient();
const messages=window.PortalDemoWorkflow.createClient();
const el=(tag,css,txt)=>{const n=document.createElement(tag);if(css)n.className=css;if(txt!==undefined)n.textContent=String(txt);return n;};
const link=(txt,href)=>{const a=el("a","pc-button pc-button--secondary",txt);a.href=href;return a;};
function student(container,identity,change){
 const steps=tasks.list(identity),done=steps.filter(x=>x.done).length;
 const panel=el("section","pc-card");panel.id="studentPersonalPlan";
 panel.append(el("h3","","Meu planejamento de mobilidade"),
  el("p","pc-notice","Organize tarefas e prazos pessoais sem alterar os documentos oficiais. Cada conta fictícia guarda seus próprios dados neste navegador."));
 const info=el("p","pc-plan-summary",done+" de "+steps.length+" etapas concluídas");
 const progress=el("progress","pc-plan-progress");progress.value=done;progress.max=steps.length||1;
 progress.setAttribute("aria-label","Progresso do planejamento pessoal");
 panel.append(info,progress);
 const list=el("div","pc-plan-tasks");
 for(const item of steps){
  const row=el("div","pc-plan-task"),label=el("label","pc-plan-label");
  const checkbox=el("input");checkbox.type="checkbox";checkbox.checked=!!item.done;
  checkbox.addEventListener("change",()=>{try{tasks.toggle(identity,item.id,checkbox.checked);change("Progresso salvo.");}catch(e){change(e.message);}});
  label.append(checkbox,el("span","",item.label));row.append(label);
  if(item.deadline)row.append(el("span","pc-plan-date","Prazo: "+item.deadline.split("-").reverse().join("/")));
  const remove=el("button","pc-button pc-button--secondary","Excluir");remove.type="button";
  remove.setAttribute("aria-label","Excluir etapa "+item.label);
  remove.addEventListener("click",()=>{try{tasks.remove(identity,item.id);change("Etapa excluída.");}catch(e){change(e.message);}});
  row.append(remove);list.append(row);
 }
 panel.append(list);
 const form=el("form","pc-form pc-plan-form");form.id="studentPlanForm";
 const nameGroup=el("label","pc-field"),label=el("span","","Nova tarefa");
 const input=el("input");input.type="text";input.minLength=5;input.maxLength=120;input.required=true;
 input.placeholder="Ex.: consultar edital da DRI";nameGroup.append(label,input);form.append(nameGroup);
 const dateGroup=el("label","pc-field");
 const date=el("input");date.type="date";dateGroup.append(el("span","","Prazo (opcional)"),date);form.append(dateGroup);
 const submit=el("button","pc-button","Adicionar etapa");submit.type="submit";form.append(submit);
 form.addEventListener("submit",event=>{event.preventDefault();try{tasks.add(identity,input.value,date.value);change("Etapa adicionada ao planejamento.");}catch(e){change(e.message);}});
 panel.append(form);
 const resources=el("div","pc-admin-controls");
 for(const [title,url]of [["Documentação","#/documentos"],["Pesquisar universidades","#/universidades"],["Passo a passo","#/processo"],["Minha conta e favoritos","./conta.html"]])resources.append(link(title,url));
 panel.append(resources);container.append(panel);
}
function overview(container,identity){
 const isManager=!!identity.isDemoManager;
 const inquiries=messages.listTickets(identity),candidates=messages.listApplications(identity);
 const panel=el("section","pc-card");panel.id=isManager?"managerOverview":"facultyOverview";
 panel.append(el("h3","",isManager?"Painel de gestão demonstrativa":"Painel de orientação docente"));
 const stats=el("div","pc-profile-stats");
 for(const [name,value] of [
  ["Mensagens recebidas",inquiries.length],
  ["Aguardando atendimento",inquiries.filter(x=>["aberto","em_atendimento"].includes(x.status)).length],
  ["Candidaturas de exemplo",candidates.length]
 ]){
  const card=el("div","pc-profile-stat");
  card.append(el("strong","",value),el("span","",name));stats.append(card);
 }
 panel.append(stats);
 panel.append(el("p","pc-notice",isManager?
  "Acompanhe os atendimentos encaminhados à gestão, altere o andamento das candidaturas e mantenha o catálogo e os comunicados fictícios.":
  "Sua caixa recebe dúvidas destinadas ao docente, que podem ser respondidas e acompanhadas. Registre também pareceres orientativos nas candidaturas."));
 const links=el("div","pc-admin-controls");
 if(isManager){
  links.append(link("Administrar convênios","#/administracao"),link("Criar comunicados","./conta.html"),link("Ver catálogo","#/destinos"));
 }else{
  links.append(link("Orientações docentes","#/docentes"),link("Consultar documentação","#/documentos"));
 }
 if(isManager){
  const reset=el("button","pc-button pc-button--secondary","Restaurar atendimentos de exemplo");
  reset.type="button";
  reset.addEventListener("click",()=>{
    if(!window.confirm("Restaurar conversas e candidaturas fictícias iniciais? Isso apaga as simulações locais feitas neste navegador."))return;
    messages.reset();window.location.reload();
  });
  panel.append(reset);
 }
 panel.append(links);container.append(panel);
}
window.PortalRoleDashboard={render(container,identity,change){
 if(identity?.isDemoManager){overview(container,identity);return;}
 if(identity?.role==="docente"){overview(container,identity);return;}
 if(identity?.role==="aluno")student(container,identity,change);
}};
})();
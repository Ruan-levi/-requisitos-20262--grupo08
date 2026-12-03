/* Orientação acadêmica demonstrativa. O docente só acessa suas demandas e pareceres. */
(function(){
"use strict";
const auth=window.PortalDemoAuth.createClient();
const flow=window.PortalDemoWorkflow.createClient();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const link=(text,url)=>{const n=el("a","ps-link",text);n.href=url;return n;};
const states={aberto:"Aguardando resposta",em_atendimento:"Em atendimento",respondido:"Respondido",resolvido:"Resolvido",enviado:"Registrada",em_analise:"Em análise",ajuste_solicitado:"Ajustes solicitados",deferido_demo:"Deferida (simulação)",indeferido_demo:"Indeferida (simulação)"};
async function render(container){
  container.replaceChildren();
  const user=await auth.restore(),valid=user?.role==="docente"&&!user?.isDemoManager;
  const hero=el("section","ps-hero");
  hero.append(el("span","ps-eyebrow","ÁREA DO DOCENTE · DEMONSTRAÇÃO"),
    el("h2","",valid?"Organize suas orientações acadêmicas":"Espaço do docente"),
    el("p","",valid?"Visualize os alunos que solicitaram orientação, acompanhe atendimentos e registre pareceres nas candidaturas demonstrativas.":"Acesse com o perfil fictício de docente para visualizar suas atividades."));
  container.append(hero);
  if(!valid){
    const panel=el("section","ps-panel");panel.append(el("p","ps-muted",user?"Esta área não pertence ao perfil atual.":"Entre para experimentar o painel acadêmico fictício."));
    panel.append(link(user?"Abrir mensagens":"Entrar ou cadastrar",user?"#/comunicacao":"./conta.html"));container.append(panel);return;
  }
  const tickets=flow.listTickets(user),apps=flow.listApplications(user);
  const overview=el("section","ps-metrics");
  for(const [value,label] of [[tickets.length,"Solicitações recebidas"],[tickets.filter(x=>["aberto","em_atendimento"].includes(x.status)).length,"Aguardando orientação"],[apps.length,"Candidaturas para parecer"]]){
    const card=el("div","ps-metric");card.append(el("strong","",value),el("span","",label));overview.append(card);
  }
  container.append(overview);
  const shortcuts=el("section","ps-shortcuts");
  shortcuts.append(link("Responder mensagens","#/comunicacao"),link("Orientações docentes","#/docentes"),link("Documentação acadêmica","#/documentos"));container.append(shortcuts);
  const panel=el("section","ps-panel");panel.id="facultyInboxSummary";
  const head=el("div","ps-heading-row");head.append(el("div","",""),link("Abrir caixa completa","#/comunicacao"));
  head.firstChild.append(el("h3","","Solicitações dos estudantes"),el("p","ps-muted","Somente mensagens encaminhadas aos docentes. Para responder ou mudar o status, abra a caixa de mensagens."));
  panel.append(head);
  const filters=el("div","ps-filters");
  const search=el("input");search.type="search";search.placeholder="Buscar aluno ou assunto";search.setAttribute("aria-label","Buscar atendimento do docente");
  const status=el("select");status.setAttribute("aria-label","Filtrar por situação");
  for(const [value,text] of [["todos","Todos os atendimentos"],["aberto","Aguardando resposta"],["em_atendimento","Em atendimento"],["respondido","Respondidos"],["resolvido","Resolvidos"]]){
    const opt=el("option","",text);opt.value=value;status.append(opt);
  }
  filters.append(search,status);panel.append(filters);
  const results=el("div","ps-inbox-list");panel.append(results);
  function paint(){
    results.replaceChildren();
    const q=search.value.trim().toLocaleLowerCase("pt-BR");
    const subset=tickets.filter(x=>(status.value==="todos"||x.status===status.value)&&
      (!q||(x.authorName+" "+x.subject+" "+x.category).toLocaleLowerCase("pt-BR").includes(q)));
    if(!subset.length)results.append(el("p","ps-empty","Nenhum atendimento encontrado nesse filtro."));
    for(const item of subset){
      const row=el("article","ps-inbox-item"),head=el("div","ps-interest-head");
      head.append(el("strong","",item.subject),el("span","ps-status",states[item.status]||item.status));
      row.append(head,el("p","ps-muted","Aluno: "+item.authorName+" · "+item.category));
      const preview=item.messages[item.messages.length-1];
      if(preview)row.append(el("p","ps-preview",preview.senderName+": "+preview.text.slice(0,190)));
      row.append(link("Responder na aba Mensagens","#/comunicacao"));results.append(row);
    }
  }
  search.addEventListener("input",paint);status.addEventListener("change",paint);paint();container.append(panel);
  const pareces=el("section","ps-panel");pareces.id="facultyCandidateOverview";
  pareces.append(el("h3","","Candidaturas para orientação"),el("p","ps-muted","O parecer é apenas acadêmico e ilustrativo; não aprova vaga ou participação em edital."));
  if(!apps.length)pareces.append(el("p","ps-empty","Nenhuma candidatura fictícia disponível."));
  for(const item of apps){
    const row=el("article","ps-inbox-item");
    row.append(el("strong","",item.destination),el("p","ps-muted","Aluno: "+item.authorName+" · "+item.program));
    row.append(el("p","ps-preview",item.motivation.slice(0,190)));
    row.append(link("Consultar e registrar parecer","#/comunicacao"));pareces.append(row);
  }
  container.append(pareces);
  window.PortalAcademicDraftUI?.renderTeacher(container,user);
}
window.PortalFacultySpace={render};
})();
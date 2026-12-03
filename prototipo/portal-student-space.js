/* Espaço do aluno, complemento local às páginas públicas existentes.
 * Não substitui documentos, editais nem os guias do portal.
 */
(function(){
"use strict";
const auth=window.PortalDemoAuth.createClient();
const flow=window.PortalDemoWorkflow.createClient();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const link=(text,url,secondary=true)=>{const a=el("a",secondary?"ps-link":"ps-link ps-link--primary",text);a.href=url;return a;};
const labels={enviado:"Interesse registrado",em_analise:"Em análise",ajuste_solicitado:"Ajustes solicitados",deferido_demo:"Deferido na demonstração",indeferido_demo:"Não deferido na demonstração"};
let root=null,universityData=[],notice="";
async function render(container,catalogue){
  root=container;universityData=catalogue;container.replaceChildren();
  const user=await auth.restore();
  const hero=el("section","ps-hero");
  hero.append(el("span","ps-eyebrow","MEU INTERCÂMBIO · PORTAL DO ALUNO"),
    el("h2","",user?.role==="aluno"&&!user.isDemoManager?"Seu intercâmbio começa com um plano":"Área pessoal do aluno"),
    el("p","",user?.role==="aluno"&&!user.isDemoManager
      ?"Compare destinos, salve favoritos, organize documentos e acompanhe seus interesses em um só lugar."
      :"Entre com uma conta de aluno para organizar suas oportunidades e seu planejamento."));
  container.append(hero);
  if(!user||user.role!=="aluno"||user.isDemoManager){
    const box=el("section","ps-panel");box.append(el("p","",user?"Esta área é específica do aluno. Sua conta atual mantém acesso às páginas públicas e à própria área de trabalho.":"O conteúdo público permanece acessível sem cadastro."));
    box.append(link(user?"Abrir minhas mensagens":"Entrar ou criar conta",user?"#/comunicacao":"./conta.html",false));container.append(box);return;
  }
  if(notice){const status=el("p","ps-flash",notice);status.setAttribute("role","status");container.append(status);}
  let favorites=[];
  try{favorites=await auth.favorites();}catch(error){container.append(el("p","ps-flash",error.message));}
  const visible=universityData.filter(d=>d&&d.id&&d.name);
  const choices=visible.map(d=>({id:d.id,name:d.name,country:d.country||"País não especificado",field:d.field||"geral",summary:typeof d.summary==="object"?(d.summary.pt||d.summary.en||""):String(d.summary||d.focus||""),steps:Array.isArray(d.steps?.pt)?d.steps.pt:[],demoManaged:!!d.demoManaged}));
  const applications=flow.listApplications(user);
  const goals=window.PortalStudentPlan.createClient().list(user);
  const stats=el("section","ps-metrics");
  for(const [value,label]of [[favorites.length,"Universidades salvas"],[applications.length,"Interesses registrados"],[goals.filter(t=>t.done).length+"/"+goals.length,"Etapas concluídas"]]){
    const metric=el("div","ps-metric");metric.append(el("strong","",value),el("span","",label));stats.append(metric);
  }
  container.append(stats);
  const shortcuts=el("section","ps-shortcuts");
  shortcuts.append(link("Meus pedidos e respostas","#/comunicacao",false),link("Pesquisar universidades","#/universidades"),link("Ver documentação","#/documentos"),link("Passo a passo","#/processo"));
  container.append(shortcuts);

  const favoritesBox=el("section","ps-panel");favoritesBox.id="studentFavorites";
  favoritesBox.append(el("h3","","Universidades de interesse"),el("p","ps-muted","Salve instituições para comparar opções. Favoritar não equivale a uma inscrição ou a um convênio confirmado."));
  const list=el("div","ps-favorite-items");
  if(!favorites.length)list.append(el("p","ps-empty","Você ainda não salvou universidades. Escolha uma instituição abaixo para começar."));
  for(const id of favorites){
    const uni=choices.find(d=>d.id===id);
    const row=el("div","ps-favorite");
    row.append(el("strong","",uni?.name||id),el("span","",uni?.country||"Referência fora do catálogo visível"));
    if(uni)row.append(link("Ver informações","#/destinos/"+encodeURIComponent(id)));
    const button=el("button","ps-action ps-action--light","Remover");button.type="button";
    button.addEventListener("click",async()=>{try{await auth.saveFavorite(id,false);notice="Universidade removida dos favoritos.";}catch(e){notice=e.message;}await render(container,catalogue);});
    row.append(button);list.append(row);
  }
  favoritesBox.append(list);
  const saveForm=el("form","ps-inline-form");saveForm.id="studentSaveFavorite";
  const pick=el("select");pick.setAttribute("aria-label","Selecione universidade para salvar");
  const placeholder=el("option","","Selecione uma universidade...");placeholder.value="";pick.append(placeholder);
  for(const d of choices){const option=el("option","",d.name+" · "+d.country);option.value=d.id;pick.append(option);}
  pick.required=true;
  const saveBtn=el("button","ps-action","Salvar nos favoritos");saveBtn.type="submit";
  saveForm.append(pick,saveBtn);
  saveForm.addEventListener("submit",async e=>{e.preventDefault();try{await auth.saveFavorite(pick.value,true);notice="Universidade adicionada aos favoritos.";}catch(error){notice=error.message;}await render(container,catalogue);});
  favoritesBox.append(saveForm);container.append(favoritesBox);

  const comparison=el("section","ps-panel");comparison.id="studentCompare";
  comparison.append(el("h3","","Comparar universidades"),el("p","ps-muted","Compare referências de país, área e orientações disponíveis no protótipo. Confirme requisitos e vigência nas fontes oficiais."));
  const selectWrap=el("div","ps-compare-selects");
  const createSelect=(label)=>{
    const group=el("label","ps-field"),select=el("select");group.append(el("span","",label));
    const first=el("option","","Escolher instituição");first.value="";select.append(first);
    for(const d of choices){const option=el("option","",d.name);option.value=d.id;select.append(option);}
    group.append(select);selectWrap.append(group);return select;
  };
  const first=createSelect("Primeira instituição"),second=createSelect("Segunda instituição");
  if(favorites[0]&&choices.some(d=>d.id===favorites[0]))first.value=favorites[0];
  if(favorites[1]&&choices.some(d=>d.id===favorites[1]))second.value=favorites[1];
  comparison.append(selectWrap);
  const results=el("div","ps-compare-results");results.id="studentCompareResults";comparison.append(results);
  function paint(){
    results.replaceChildren();
    if(!first.value||!second.value){results.append(el("p","ps-empty","Selecione duas universidades para comparar as informações."));return;}
    if(first.value===second.value){results.append(el("p","ps-empty","Selecione duas instituições diferentes."));return;}
    for(const id of [first.value,second.value]){
      const d=choices.find(x=>x.id===id);if(!d)continue;
      const card=el("article","ps-compare-card");
      card.append(el("h4","",d.name),el("p","","País: "+d.country),el("p","","Área: "+({tecnologia:"Tecnologia",gestao:"Gestão",saude:"Saúde",geral:"Geral"}[d.field]||d.field)),
        el("p","",d.summary.slice(0,220)||"Consulte o guia da instituição."));
      if(d.demoManaged)card.append(el("small","ps-local-label","Informação demonstrativa, não oficial"));
      card.append(link("Ver informações e fontes","#/destinos/"+encodeURIComponent(d.id)));results.append(card);
    }
  }
  first.addEventListener("change",paint);second.addEventListener("change",paint);paint();container.append(comparison);

  const interest=el("section","ps-panel");interest.id="studentInterest";
  interest.append(el("h3","","Demonstrar interesse"),el("p","ps-muted","Registre uma intenção fictícia de mobilidade para acompanhar a orientação do docente e da gestão."));
  const form=el("form","ps-interest-form");form.id="studentInterestForm";
  const field=(title,tag)=>{
    const group=el("label","ps-field"),n=el(tag);group.append(el("span","",title));n.required=true;group.append(n);form.append(group);return n;
  };
  const dest=field("Universidade desejada","select");
  for(const d of choices){const option=el("option","",d.name);option.value=d.id;dest.append(option);}
  const type=field("Modalidade de interesse","select");
  for(const x of ["Intercâmbio acadêmico","Dupla titulação","Free Mover"]){const option=el("option","",x);option.value=x;type.append(option);}
  const reason=field("Motivo do interesse (fictício)","textarea");
  reason.rows=3;reason.minLength=10;reason.maxLength=1000;reason.placeholder="O que você gostaria de estudar ou conhecer?";
  const submit=el("button","ps-action","Registrar interesse demonstrativo");submit.type="submit";form.append(submit);
  form.addEventListener("submit",async e=>{e.preventDefault();submit.disabled=true;
    try{const selected=choices.find(d=>d.id===dest.value);flow.apply(user,{program:type.value,destination:selected?.name||dest.value,motivation:reason.value});notice="Interesse registrado. Acompanhe o status nesta área.";}
    catch(error){notice=error.message;}await render(container,catalogue);
  });
  interest.append(form);
  const history=el("div","ps-interest-list");
  history.append(el("h4","","Meus interesses e histórico"));
  if(!applications.length)history.append(el("p","ps-empty","Nenhum interesse demonstrativo registrado."));
  for(const item of applications){
    const row=el("article","ps-interest-item");
    const top=el("div","ps-interest-head");
    top.append(el("strong","",item.destination),el("span","ps-status",labels[item.status]||item.status));row.append(top);
    row.append(el("p","ps-muted",item.program));
    for(const h of item.history||[]){row.append(el("p","ps-history",h.actor+": "+h.text));}
    history.append(row);
  }
  interest.append(history);container.append(interest);
  const tasks=el("section","ps-student-plan");
  window.PortalRoleDashboard?.render(tasks,user,async text=>{notice=text;await render(container,catalogue);});
  container.append(tasks);
}
window.PortalStudentSpace={render};
})();

/* Acesso contextual após login. Não altera o conteúdo público da home. */
(function(){
"use strict";
const client=window.PortalDemoAuth.createClient();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const roles={
 aluno:{name:"Área do aluno",description:"Continue sua preparação para o intercâmbio.",
  links:[["✦","Meu Intercâmbio","Favoritos, comparações, interesses e planejamento","#/meu-intercambio"],
         ["✉","Mensagens","Envie dúvidas e acompanhe respostas","#/comunicacao"],
         ["✓","Documentação","Confira o passo a passo e as fontes oficiais","#/documentos"]]},
 docente:{name:"Área do docente",description:"Oriente estudantes e acompanhe demandas acadêmicas.",
  links:[["▤","Área do Docente","Atendimentos recebidos, pareceres e orientações","#/area-docente"],
         ["✉","Mensagens","Responda às dúvidas endereçadas ao docente","#/comunicacao"],
         ["◎","Mobilidade docente","Consulte orientações acadêmicas","#/docentes"]]},
 gestor:{name:"Área do gestor",description:"Acompanhe o portal e organize conteúdos demonstrativos.",
  links:[["⚙","Administração","Editar convênios e universidades fictícias","#/administracao"],
         ["✉","Mensagens","Atendimentos da gestão e status de candidaturas","#/comunicacao"],
         ["▤","Comunicados","Criar, revisar e publicar conteúdo de exemplo","./conta.html"]]}
};
async function render(){
 const host=document.getElementById("profileHighlights");if(!host)return;
 let user=null;try{user=await client.restore();}catch(_){}
 host.replaceChildren();
 if(!user||location.hash.startsWith("#/")){host.hidden=true;return;}
 const key=user.isDemoManager?"gestor":user.role==="docente"?"docente":"aluno";
 const value=roles[key];host.hidden=false;
 const wrap=el("div","container ps-home-inner");
 const title=el("div","ps-home-heading");
 title.append(el("span","ps-eyebrow","ACESSOS DO SEU PERFIL · DEMONSTRAÇÃO"),
   el("h2","",value.name),el("p","",value.description));
 wrap.append(title);
 const grid=el("div","ps-home-grid");
 for(const [symbol,label,description,href]of value.links){
  const card=el("a","ps-home-card");card.href=href;
  card.append(el("span","ps-home-symbol",symbol),el("strong","",label),el("small","",description),el("span","ps-home-arrow","Abrir →"));
  grid.append(card);
 }
 wrap.append(grid);host.append(wrap);
}
document.addEventListener("DOMContentLoaded",render);
window.addEventListener("hashchange",()=>{if(!location.hash||location.hash==="#inicio")render();});
window.PortalProfileHome={render};
})();

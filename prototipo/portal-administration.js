/* Área exclusiva da conta gestora fictícia; os dados originais do portal não mudam. */
(function(){
"use strict";
const client=window.PortalAgreements.createClient();
const auth=window.PortalDemoAuth.createClient();
const fields=[
 ["name","Nome da instituição","text"],["country","País","text"],["city","Cidade","text"],
 ["field","Área acadêmica","select"],["description","Descrição e requisitos orientativos","textarea"],
 ["stepsText","Passo a passo (2–8 linhas)","textarea"],["source","Fonte de referência HTTPS","url"],
 ["process","Portal de mobilidade HTTPS","url"]
];
const categories=[["geral","Geral"],["tecnologia","Tecnologia"],["gestao","Gestão"],["saude","Saúde"]];
let target=null,original=[],editing=null,flash="";
const el=(tag,cls,value)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(value!==undefined)x.textContent=String(value);return x;};
async function render(mount,base){
 target=mount;original=base;target.replaceChildren();
 let identity=null;
 try{identity=await auth.restore();}catch(_){}
 const head=el("section","pc-heading");
 head.append(el("span","pc-eyebrow","GESTÃO DO PORTAL · SIMULAÇÃO"),
  el("h2","","Convênios e universidades"),el("p","","Crie, edite, oculte e restaure registros locais do catálogo. As informações originais do protótipo são preservadas."));
 head.append(el("p","pc-alert","Alterações somente neste navegador. Não confirmam convênios ativos, vagas ou mudanças institucionais na Unifor."));
 target.append(head);
 if(!identity?.isDemoManager){
  const warning=el("section","pc-card");
  warning.append(el("h3","","Acesso exclusivo do gestor demonstrativo"),el("p","pc-notice","Faça login com a conta fictícia de gestor para testar a área administrativa."));
  const link=el("a","pc-button","Abrir login");link.href="./conta.html";warning.append(link);target.append(warning);return;
 }
 if(flash){const status=el("p","pc-feedback",flash);status.setAttribute("role","status");target.append(status);}
 const grid=el("div","pc-admin-layout");
 const editor=el("section","pc-card pc-admin-editor");editor.append(el("h3","",editing?"Editar registro":"Cadastrar referência"));
 const form=el("form","pc-form");form.id="agreementEditorForm";
 const controls={};
 for(const [name,label,type] of fields){
  const group=el("label","pc-field");group.append(el("span","",label));
  const input=el(type==="textarea"?"textarea":type==="select"?"select":"input");
  if(type==="textarea")input.rows=name==="stepsText"?5:3;
  if(["text","url"].includes(type))input.type=type;
  if(type==="select")for(const [value,title] of categories){const option=el("option","",title);option.value=value;input.append(option);}
  input.name=name;input.required=true;input.maxLength=name==="stepsText"?1300:name==="description"?600:480;
  group.append(input);form.append(group);controls[name]=input;
 }
 if(editing){
  const existing=client.listAll(original).find(x=>x.id===editing);
  if(existing){const values=client.savedFields(existing);for(const [k,input] of Object.entries(controls))input.value=values[k]||"";}
  else editing=null;
 }
 if(!editing){
  controls.source.value="https://unifor.br/dri/convenios";
  controls.stepsText.value="Consultar a DRI e conferir o edital vigente.\nConfirmar regras e documentos com a coordenação.\nConsultar as instruções da universidade estrangeira.";
 }
 const buttons=el("div","pc-admin-controls");
 const submit=el("button","pc-button",editing?"Salvar edição local":"Adicionar referência");submit.type="submit";buttons.append(submit);
 if(editing){const cancel=el("button","pc-button pc-button--secondary","Cancelar");
  cancel.type="button";cancel.addEventListener("click",()=>{editing=null;flash="Edição cancelada.";render(target,original);});buttons.append(cancel);}
 form.append(buttons);
 form.addEventListener("submit",async event=>{
  event.preventDefault();submit.disabled=true;
  try{
   const user=await auth.restore();
   client.save(user,{id:editing||undefined,...Object.fromEntries(Object.entries(controls).map(([key,value])=>[key,value.value]))},original);
   flash=editing?"Referência editada neste navegador.":"Referência fictícia adicionada ao catálogo.";
   editing=null;
  }catch(error){flash=error.message;}
  render(target,original);
 });
 editor.append(form);grid.append(editor);
 const area=el("section","pc-card pc-admin-records-area");
 const title=el("div","pc-admin-heading");title.append(el("h3","","Gerenciar catálogo"),el("span","pc-admin-badge",client.list(original).length+" visíveis"));area.append(title);
 const search=el("input","pc-admin-search");search.type="search";search.placeholder="Buscar nome, país ou cidade";search.setAttribute("aria-label","Filtrar registros do catálogo");area.append(search);
 const records=el("div","pc-admin-records");area.append(records);
 const act=(caption,callback,primary=false)=>{const button=el("button",primary?"pc-button":"pc-button pc-button--secondary",caption);
  button.type="button";button.addEventListener("click",async()=>{button.disabled=true;
   try{await callback();}catch(e){flash=e.message;}await render(target,original);
  });return button;};
 function paint(filter=""){
  records.replaceChildren();
  const all=client.listAll(original).filter(d=>(d.name+" "+d.country+" "+(d.city||"")).toLocaleLowerCase("pt-BR").includes(filter.toLocaleLowerCase("pt-BR")));
  if(!all.length){records.append(el("p","pc-notice","Nenhum registro encontrado."));return;}
  for(const item of all){
   const row=el("article","pc-admin-record"+(item.demoStatus==="oculto"?" pc-admin-record--hidden":""));
   const details=el("div","pc-admin-record-info");
   details.append(el("strong","",item.name),el("small","",item.country+" · "+(item.city||"Cidade não informada")));
   const state=item.demoStatus==="oculto"?"Oculto":item.demoStatus==="editado"?"Editado":item.demoStatus==="adicionado"?"Criado":"Original";
   details.append(el("span","pc-admin-badge",state));row.append(details);
   const rowActions=el("div","pc-admin-record-actions");
   if(item.demoStatus==="oculto"){
    rowActions.append(act("Restaurar",async()=>{
      if(!window.confirm("Restaurar referência original "+item.name+"?"))return;
      client.restore(await auth.restore(),item.id,original);flash="Referência restaurada.";
    }));
   }else{
    rowActions.append(act("Editar",async()=>{
      editing=item.id;flash="Editando: "+item.name;
      document.querySelector("#portalAdmin")?.scrollIntoView({block:"start",behavior:"instant"});
    }));
    rowActions.append(act(item.demoStatus==="adicionado"?"Excluir":"Ocultar",async()=>{
      if(!window.confirm((item.demoStatus==="adicionado"?"Excluir registro fictício ":"Ocultar referência original ")+item.name+"?"))return;
      client.remove(await auth.restore(),item.id,original);editing=null;flash="Alteração salva apenas neste navegador.";
    }));
   }
   row.append(rowActions);records.append(row);
  }
 }
 search.addEventListener("input",()=>paint(search.value));paint();grid.append(area);target.append(grid);
 const footer=el("section","pc-card");
 footer.append(el("h3","","Outras funções do gestor"));
 const links=el("div","pc-admin-controls");
 const communicate=el("a","pc-button pc-button--secondary","Gerenciar mensagens e candidaturas");communicate.href="#/comunicacao";links.append(communicate);
 const editorial=el("a","pc-button pc-button--secondary","Editar comunicados fictícios");editorial.href="./conta.html";links.append(editorial);
 const catalog=el("a","pc-button pc-button--secondary","Visualizar catálogo público");catalog.href="#/destinos";links.append(catalog);
 footer.append(links);
 const reset=act("Restaurar todo o catálogo original",async()=>{
  if(!window.confirm("Remover TODAS as edições, ocultações e inclusões fictícias deste navegador?"))return;
  client.reset(await auth.restore());editing=null;flash="O catálogo demonstrativo foi restaurado.";
 });
 reset.classList.add("pc-admin-reset");footer.append(reset);target.append(footer);
 window.PortalAcademicDraftUI?.renderManager(target,identity);
}
window.PortalAdministration={render};
})();
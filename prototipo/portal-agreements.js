/* Administração demonstrativa de convênios e instituições.
 * Não altera referências originais; mantém inclusões, edições e ocultações em localStorage.
 * NÃO é CMS institucional e não oferece autorização segura de servidor.
 */
(function(global){
"use strict";
const KEY="internacionaliza.demo.agreements.v1";
const FIELDS=["name","country","city","field","description","stepsText","source","process"];
const TYPES=["geral","tecnologia","gestao","saude"];
function createClient(options={}){
  const store=options.storage||(typeof localStorage!=="undefined"?localStorage:null);
  function requireManager(user){
    if(!user||user.isDemoManager!==true)throw new Error("A administração ilustrativa é exclusiva da conta fictícia de gestor.");
  }
  function state(){
    if(!store)return {custom:[],edits:{},hidden:[]};
    try{
      const s=JSON.parse(store.getItem(KEY)||"null");
      return s&&Array.isArray(s.custom)&&s.edits&&typeof s.edits==="object"&&Array.isArray(s.hidden)
        ?s:{custom:[],edits:{},hidden:[]};
    }catch(_){return {custom:[],edits:{},hidden:[]};}
  }
  function commit(data){if(!store)throw Error("Armazenamento local indisponível.");store.setItem(KEY,JSON.stringify(data));}
  function text(value,max,label,optional=false){
    const s=String(value||"").trim();
    if(!optional&&s.length<3)throw Error(label+" deve ter pelo menos 3 caracteres.");
    if(s.length>max)throw Error(label+" excede "+max+" caracteres.");
    return s;
  }
  function safeUrl(input,label){
    const s=text(input,480,label);
    let url;
    try{url=new URL(s);}catch(_){throw Error(label+" deve ser um endereço HTTPS válido.");}
    if(url.protocol!=="https:"||!url.hostname||url.username||url.password)throw Error(label+" deve ser HTTPS e sem credenciais.");
    return url.href;
  }
  function normalize(values){
    const p={};
    p.name=text(values.name,110,"Nome da instituição");
    p.country=text(values.country,64,"País");
    p.city=text(values.city,80,"Cidade");
    p.field=TYPES.includes(values.field)?values.field:"";
    if(!p.field)throw Error("Selecione a área acadêmica.");
    p.description=text(values.description,600,"Resumo orientativo");
    p.stepsText=text(values.stepsText,1300,"Passo a passo");
    p.source=safeUrl(values.source,"Fonte de referência");
    p.process=safeUrl(values.process,"Portal de mobilidade");
    const steps=p.stepsText.split("\n").map(x=>x.trim()).filter(Boolean);
    if(steps.length<2||steps.length>8)throw Error("Informe de 2 a 8 etapas, uma por linha.");
    return p;
  }
  function asDestination(record,original={}){
    const toLanguage=s=>({pt:s,en:s});
    const stages=record.stepsText.split("\n").map(x=>x.trim()).filter(Boolean);
    return {
      ...original,...record,flag:original.flag||"🌐",
      summary:toLanguage(record.description),
      focus:record.description,
      note:toLanguage("Registro ilustrativo alterado no navegador. Não confirma convênio vigente, seleção ou vagas; confira as fontes oficiais."),
      subjects:toLanguage(["Referência demonstrativa","Mobilidade acadêmica"]),
      steps:toLanguage(stages),
      fieldLabel:({"geral":"Geral","tecnologia":"Tecnologia","gestao":"Gestão","saude":"Saúde"})[record.field],
      origin:record.source,homepage:original.homepage||record.process,extra:original.extra||record.process,
      extraSources:original.extraSources||[],demoManaged:true
    };
  }
  function list(original){
    const s=state();
    return original.filter(d=>!s.hidden.includes(d.id)).map(d=>
      s.edits[d.id]?asDestination(s.edits[d.id],d):d
    ).concat(s.custom.map(d=>asDestination(d)));
  }
  function listAll(original){
    const s=state();
    return original.map(d=>({
      ...(s.edits[d.id]?asDestination(s.edits[d.id],d):d),
      demoStatus:s.hidden.includes(d.id)?"oculto":s.edits[d.id]?"editado":"original"
    })).concat(s.custom.map(x=>({...asDestination(x),demoStatus:"adicionado"})));
  }
  function savedFields(data){
    return {...data,city:data.city||({salamanca:"Salamanca",porto:"Porto",cuyo:"Mendoza"}[data.id]||""),stepsText:data.stepsText||(
      Array.isArray(data.steps?.pt)?data.steps.pt.join("\n"):
      Array.isArray(data.steps)?data.steps.join("\n"):""
    ),description:data.description||data.summary?.pt||data.focus||"" ,
    source:data.source||data.origin||"",process:data.process||""};
  }
  function save(user,values,original){
    requireManager(user);
    const s=state(),clean=normalize(values);
    const id=String(values.id||"");
    if(id){
      if(s.hidden.includes(id))throw Error("Restaure a instituição antes de editar.");
      if(s.custom.some(x=>x.id===id))s.custom=s.custom.map(x=>x.id===id?{...x,...clean}:x);
      else if(original.some(d=>d.id===id))s.edits[id]=clean;
      else throw Error("Instituição não encontrada para edição.");
    }else{
      const idNew="demo-"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8));
      s.custom.push({...clean,id:idNew});
    }
    commit(s);return id||s.custom[s.custom.length-1].id;
  }
  function remove(user,id,original){
    requireManager(user);
    const s=state();
    if(s.custom.some(x=>x.id===id))s.custom=s.custom.filter(x=>x.id!==id);
    else if(original.some(x=>x.id===id)){if(!s.hidden.includes(id))s.hidden.push(id);}
    else throw Error("Instituição não encontrada.");
    commit(s);
  }
  function restore(user,id,original){
    requireManager(user);
    if(!original.some(x=>x.id===id))throw Error("Somente registros do catálogo original podem ser restaurados.");
    const s=state();s.hidden=s.hidden.filter(x=>x!==id);delete s.edits[id];commit(s);
  }
  function reset(user){requireManager(user);if(!store)throw Error("Armazenamento indisponível.");store.removeItem(KEY);}
  function allowedUrl(url){const s=state();return [...s.custom,...Object.values(s.edits)].some(item=>item.source===url||item.process===url);}
  return {key:KEY,state,list,listAll,save,remove,restore,reset,allowedUrl,savedFields,requireManager};
}
if(typeof module!=="undefined"&&module.exports)module.exports={createClient};
if(global)global.PortalAgreements={createClient};
})(typeof window!=="undefined"?window:null);

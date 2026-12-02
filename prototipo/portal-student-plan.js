/* Planejamento pessoal demonstrativo do aluno. Cada perfil usa seu próprio registro. */
(function(root){
"use strict";
const KEY="internacionaliza.demo.student-plans.v1";
function createClient(options={}){
 const store=options.storage||(typeof localStorage!=="undefined"?localStorage:null);
 function check(user){
  if(!user?.id||!user.demo||user.role!=="aluno"||user.isDemoManager)
   throw Error("Somente o aluno pode organizar seu planejamento pessoal.");
 }
 function all(){
  try{const value=JSON.parse(store?.getItem(KEY)||"{}");return value&&typeof value==="object"&&!Array.isArray(value)?value:{};}
  catch(_){return {};}
 }
 function seed(){
  return [
   {id:"etapa-documentos",label:"Conferir documentação e edital vigente",done:false,deadline:""},
   {id:"etapa-destinos",label:"Pesquisar universidade e disciplinas",done:false,deadline:""},
   {id:"etapa-coordenacao",label:"Consultar DRI e coordenação",done:false,deadline:""}
  ];
 }
 function list(user){
  check(user);const data=all();
  const v=data[user.id];return Array.isArray(v)?v.map(item=>({...item})):seed();
 }
 function persist(user,items){check(user);if(!store)throw Error("Armazenamento indisponível.");
  const data=all();data[user.id]=items;store.setItem(KEY,JSON.stringify(data));}
 function add(user,label,deadline=""){
  const value=String(label||"").trim();
  if(value.length<5||value.length>120)throw Error("Descreva uma etapa entre 5 e 120 caracteres.");
  if(deadline&&!/^\d{4}-\d{2}-\d{2}$/.test(deadline))throw Error("Data inválida.");
  const items=list(user);
  if(items.length>=25)throw Error("O planejamento permite até 25 etapas.");
  const id="step-"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,6));
  items.push({id,label:value,deadline,done:false});persist(user,items);return id;
 }
 function toggle(user,id,done){
  const items=list(user);const item=items.find(x=>x.id===id);
  if(!item)throw Error("Etapa inexistente.");item.done=!!done;persist(user,items);
 }
 function remove(user,id){const items=list(user);if(!items.some(x=>x.id===id))throw Error("Etapa inexistente.");
  persist(user,items.filter(x=>x.id!==id));}
 function reset(user){persist(user,seed());}
 return {list,add,toggle,remove,reset};
}
if(typeof module!=="undefined"&&module.exports)module.exports={createClient};
if(root)root.PortalStudentPlan={createClient};
})(typeof window!=="undefined"?window:null);
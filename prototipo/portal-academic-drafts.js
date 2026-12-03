/* Fila fictícia de orientações acadêmicas entre docente e gestor.
 * Armazenada só no navegador; não publica automaticamente.
 */
(function(root){
"use strict";
const KEY="internacionaliza.demo.academic-drafts.v1";
function createClient(options={}){
 const store=options.storage||(typeof localStorage!=="undefined"?localStorage:null);
 function role(user){return user?.isDemoManager?"gestor":user?.role==="docente"?"docente":"outro";}
 function read(){try{const data=JSON.parse(store?.getItem(KEY)||"[]");return Array.isArray(data)?data:[];}catch(_){return [];}}
 function persist(data){if(!store)throw Error("Armazenamento local indisponível.");store.setItem(KEY,JSON.stringify(data));}
 function validate({title,body,sourceUrl}){
  const titleVal=String(title||"").trim(),bodyVal=String(body||"").trim(),url=String(sourceUrl||"").trim();
  if(titleVal.length<5||titleVal.length>130)throw Error("Título deve ter de 5 a 130 caracteres.");
  if(bodyVal.length<15||bodyVal.length>2500)throw Error("Orientação deve ter de 15 a 2500 caracteres.");
  if(url){let parsed;try{parsed=new URL(url);}catch(_){throw Error("Fonte de referência deve ser HTTPS.");}
    if(parsed.protocol!=="https:"||parsed.username||parsed.password)throw Error("Fonte de referência deve ser HTTPS.");}
  return {title:titleVal,body:bodyVal,sourceUrl:url};
 }
 function list(user){
  if(role(user)==="gestor")return read();
  if(role(user)==="docente")return read().filter(x=>x.authorId===user.id);
  throw Error("Área exclusiva do docente e do gestor demonstrativos.");
 }
 function add(user,values){
  if(role(user)!=="docente")throw Error("Somente docentes criam sugestões acadêmicas.");
  const data=validate(values),id="ori-"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8));
  const record={id,...data,authorId:user.id,authorName:user.name,status:"pendente",createdAt:new Date().toISOString()};
  persist([record,...read()]);return record;
 }
 function update(user,id,values){
  if(role(user)!=="docente")throw Error("Somente docentes editam sugestões próprias.");
  const data=read(),item=data.find(x=>x.id===id);
  if(!item||item.authorId!==user.id||item.status!=="pendente")throw Error("Somente sugestões pendentes de sua autoria podem ser editadas.");
  const clean=validate(values);persist(data.map(x=>x.id===id?{...x,...clean}:x));return id;
 }
 function remove(user,id){
  const data=read(),found=data.find(x=>x.id===id);
  if(!found)throw Error("Sugestão não encontrada.");
  if(role(user)!=="gestor"&&!(role(user)==="docente"&&found.authorId===user.id&&found.status==="pendente"))throw Error("Sem permissão para remover esta sugestão.");
  persist(data.filter(x=>x.id!==id));
 }
 function review(user,id,status){
  if(role(user)!=="gestor")throw Error("Somente gestor avalia sugestões.");
  if(!["aprovado","devolvido"].includes(status))throw Error("Situação inválida.");
  const data=read(),item=data.find(x=>x.id===id);if(!item)throw Error("Sugestão não encontrada.");
  persist(data.map(x=>x.id===id?{...x,status,reviewedAt:new Date().toISOString()}:x));
 }
 return {list,add,update,remove,review};
}
if(typeof module!=="undefined"&&module.exports)module.exports={createClient};
if(root)root.PortalAcademicDrafts={createClient};
})(typeof window!=="undefined"?window:null);
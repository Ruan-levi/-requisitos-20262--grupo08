/* Modo de demonstração acadêmica: contas e dados locais, sem servidor e sem autorização real.
 * NÃO usar senhas pessoais/reais. Perfis de demonstração armazenados no navegador.
 */
(function(factory){
  const root=typeof window!=="undefined"?window:globalThis;
  const api=factory();
  root.PortalDemoAuth=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(function(){
  "use strict";
  const ROLES=["aluno","docente","administrador"];
  const ACCOUNTS="internacionaliza.demo.accounts.v1";
  const SESSION="internacionaliza.demo.session.v1";
  const DATA="internacionaliza.demo.data.v1";
  const FIXTURES=Object.freeze([
    {id:"demo-aluno",name:"Marina Almeida",email:"aluno@demo.com",demoPassword:"Aluno@12345",role:"aluno",requestedRole:"aluno",fixture:true},
    {id:"demo-docente",name:"Prof. Rafael Costa",email:"docente@demo.com",demoPassword:"Docente@12345",role:"docente",requestedRole:"docente",fixture:true},
    {id:"demo-gestor",name:"Equipe de Mobilidade (demo)",email:"gestor@demo.com",demoPassword:"Gestor@12345",role:"aluno",requestedRole:"administrador",fixture:true}
  ]);
  function createClient(options={}){
    const store=options.storage||(typeof localStorage!=="undefined"?localStorage:null);
    const crypt=options.crypto||(typeof globalThis!=="undefined"?globalThis.crypto:null);
    let session=null;
    function read(key,fallback){
      if(!store)throw new Error("Armazenamento indisponível. Permita o armazenamento do navegador.");
      try{const raw=store.getItem(key);return raw?JSON.parse(raw):fallback;}
      catch(e){throw new Error("Não foi possível ler os dados locais da demonstração.");}
    }
    function write(key,value){
      if(!store)throw new Error("Armazenamento indisponível. Permita o armazenamento do navegador.");
      try{if(value===null)store.removeItem(key);else store.setItem(key,JSON.stringify(value));}
      catch(e){throw new Error("Não foi possível salvar a demonstração neste navegador.");}
    }
    function accounts(){
      const list=read(ACCOUNTS,[]);
      const custom=Array.isArray(list)?list.filter(a=>!a.fixture&&!FIXTURES.some(f=>f.id===a.id||f.email===a.email)):[];
      return [...FIXTURES,...custom];
    }
    async function signInAs(role){
      const requested=role==="gestor"?"administrador":role;
      const fixture=FIXTURES.find(a=>a.requestedRole===requested);
      if(!fixture)throw new Error("Perfil demonstrativo inválido.");
      session={id:fixture.id};write(SESSION,session);
      return identity(fixture);
    }
    function records(){const obj=read(DATA,{});return obj&&typeof obj==="object"&&!Array.isArray(obj)?obj:{};}
    function uuid(){
      if(!crypt?.getRandomValues)throw new Error("Abra o portal em HTTPS ou localhost para usar a demonstração.");
      if(crypt.randomUUID)return crypt.randomUUID();
      return [...crypt.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("");
    }
    const hex=arr=>[...arr].map(n=>n.toString(16).padStart(2,"0")).join("");
    async function digest(password,salt){
      if(!crypt?.subtle||!crypt?.getRandomValues)throw new Error("Esta demonstração requer HTTPS ou localhost para proteger o cadastro local.");
      const key=await crypt.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
      const bits=await crypt.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(salt.match(/../g).map(x=>parseInt(x,16))),iterations:120000,hash:"SHA-256"},key,256);
      return hex(new Uint8Array(bits));
    }
    function same(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;
      let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
    function account(){
      if(!session?.id)throw new Error("Entre na sua conta da demonstração.");
      const found=accounts().find(x=>x.id===session.id);
      if(!found)throw new Error("Conta não encontrada neste navegador.");
      return found;
    }
    function identity(a){return {id:a.id,name:a.name,role:a.role,requestedRole:a.requestedRole,
      isAdmin:false,isDemoManager:a.requestedRole==="administrador",demo:true};}
    function userData(){const a=account(),all=records();return {a,all,data:all[a.id]||{favorites:[],progress:{},editorial:[]}};}
    function change(fn){const {a,all,data}=userData();fn(data);all[a.id]=data;write(DATA,all);}
    async function register({name,email,password,role}){
      if(!ROLES.includes(role))throw new Error("Tipo de cadastro inválido.");
      if(typeof name!=="string"||name.trim().length<2||name.trim().length>32)throw new Error("Informe um nome entre 2 e 32 caracteres.");
      if(typeof email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)throw new Error("Informe um e-mail válido.");
      if(typeof password!=="string"||password.length<10||password.length>50)throw new Error("A senha deve ter de 10 a 50 caracteres.");
      const normalized=email.trim().toLowerCase();
      const list=accounts();
      if(list.some(a=>a.email===normalized))throw new Error("Este e-mail já foi cadastrado nesta demonstração.");
      const salt=hex(crypt.getRandomValues(new Uint8Array(16)));
      const item={id:uuid(),email:normalized,name:name.trim(),role:role==="administrador"?"aluno":role,
        requestedRole:role,salt,hash:await digest(password,salt)};
      write(ACCOUNTS,[...list,item]);
      session={id:item.id};write(SESSION,session);
      return {needsVerification:false,roleRequested:role,demo:true};
    }
    async function login({email,password}){
      if(!email||!password)throw new Error("Preencha e-mail e senha.");
      const found=accounts().find(a=>a.email===String(email).trim().toLowerCase());
      if(!found||(found.fixture?!same(password,found.demoPassword):!same(await digest(password,found.salt),found.hash)))throw new Error("E-mail ou senha incorretos nesta demonstração.");
      session={id:found.id};write(SESSION,session);return identity(found);
    }
    async function restore(){const saved=read(SESSION,null);if(!saved?.id)return null;
      const found=accounts().find(a=>a.id===saved.id);if(!found){write(SESSION,null);return null;}
      session={id:found.id};return identity(found);
    }
    async function loadIdentity(){return identity(account());}
    async function logout(){session=null;write(SESSION,null);}
    async function favorites(){return [...(userData().data.favorites||[])];}
    async function saveFavorite(id,save){
      if(!/^[a-z0-9-]{2,50}$/.test(id||""))throw new Error("Destino inválido.");
      change(d=>{const set=new Set(d.favorites||[]);if(save)set.add(id);else set.delete(id);d.favorites=[...set];});
    }
    async function progress(){return Object.entries(userData().data.progress||{}).map(([check_key,completed])=>({check_key,completed}));}
    async function saveProgress(key,done){
      if(!/^[a-z0-9_:-]{2,70}$/.test(key||""))throw new Error("Etapa inválida.");
      change(d=>{d.progress={...(d.progress||{}),[key]:!!done};});
    }
    function manager(){if(!identity(account()).isDemoManager)throw new Error("Área ilustrativa exclusiva do perfil gestor demonstrativo.");}
    async function editorial(){manager();return [...(userData().data.editorial||[])];}
    async function createEditorial({title,body,sourceUrl,status,kind="comunicado"}){
      manager();
      if(typeof title!=="string"||title.trim().length<5||title.trim().length>160)throw new Error("Título inválido.");
      if(typeof body!=="string"||body.trim().length<12)throw new Error("Conteúdo muito curto.");
      let url;try{url=new URL(sourceUrl);}catch(_){throw new Error("Fonte HTTPS inválida.");}
      if(url.protocol!=="https:")throw new Error("A fonte deve utilizar HTTPS.");
      if(!["rascunho","revisao","publicado"].includes(status))throw new Error("Status inválido.");
      if(!["comunicado","edital","orientacao"].includes(kind))throw new Error("Tipo editorial inválido.");
      const record={id:uuid(),title:title.trim(),body:body.trim(),source_url:url.href,status,kind,created_at:new Date().toISOString()};
      change(d=>{d.editorial=[record,...(d.editorial||[])];});return record;
    }
    async function updateEditorial(id,status){manager();
      if(!["rascunho","revisao","publicado"].includes(status))throw new Error("Status inválido.");
      let changed=false;
      change(d=>{d.editorial=(d.editorial||[]).map(item=>{if(item.id!==id)return item;
        changed=true;return {...item,status};});});
      if(!changed)throw new Error("Comunicado não encontrado.");
    }
    async function editEditorial(id,{title,body,sourceUrl,status,kind}){
      manager();
      if(typeof title!=="string"||title.trim().length<5||title.trim().length>160)throw Error("Título inválido.");
      if(typeof body!=="string"||body.trim().length<12||body.trim().length>3000)throw Error("Conteúdo inválido.");
      let url;try{url=new URL(sourceUrl);}catch(_){throw Error("Fonte HTTPS inválida.");}
      if(url.protocol!=="https:")throw Error("A fonte deve utilizar HTTPS.");
      if(!["rascunho","revisao","publicado"].includes(status))throw Error("Status inválido.");
      const old=await editorial();
      if(kind!==undefined&&!["comunicado","edital","orientacao"].includes(kind))throw Error("Tipo editorial inválido.");
      if(!old.some(item=>item.id===id))throw Error("Comunicado não encontrado.");
      change(d=>{d.editorial=(d.editorial||[]).map(item=>item.id!==id?item:{
        ...item,title:title.trim(),body:body.trim(),source_url:url.href,status,kind:kind||item.kind||"comunicado",updated_at:new Date().toISOString()
      });});
    }
    async function deleteEditorial(id){
      manager();
      const old=await editorial();
      if(!old.some(item=>item.id===id))throw Error("Comunicado não encontrado.");
      change(d=>{d.editorial=(d.editorial||[]).filter(item=>item.id!==id);});
    }
    async function publishedEditorial(){
      const all=records();
      return accounts().filter(a=>a.requestedRole==="administrador")
        .flatMap(a=>(all[a.id]?.editorial||[]).filter(e=>e.status==="publicado"))
        .sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
    }
    return {configured:true,demo:true,profiles:FIXTURES.map(a=>({id:a.id,name:a.name,role:a.requestedRole})),
      get session(){return session;},signInAs,publishedEditorial,register,login,restore,loadIdentity,logout,
      favorites,saveFavorite,progress,saveProgress,editorial,createEditorial,updateEditorial,editEditorial,deleteEditorial};
  }
  return {createClient};
});

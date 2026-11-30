const fs=require("node:fs");
const path=require("node:path");
const files=["experience.js","index.html","conta.html","publicacoes.html"];
const root=path.resolve(__dirname,"..");
const urls=new Map();
for(const f of files){
  const text=fs.readFileSync(path.join(root,f),"utf8");
  for(const m of text.matchAll(/https?:\/\/[^\s"'<>\\\x60]+/g)){
    const raw=m[0].replace(/[);,]+$/g,"");
    let url;try{url=new URL(raw)}catch{continue}
    if(!/^https?:$/.test(url.protocol))continue;
    if(!/\.(edu|br|es|pt|de|ca|nl|mx|ar|org|com|gov)(\/|$)/i.test(url.hostname+url.pathname))continue;
    if(url.hostname==="www.w3.org"||url.hostname==="schema.org"||url.pathname==="/..." )continue;
    // URLs de Figma podem retornar 404 a clientes HTTP sem sessão, mesmo quando o arquivo é acessível no navegador.
    if(url.hostname==="figma.com"||url.hostname.endsWith(".figma.com"))continue;
    if(!urls.has(url.href))urls.set(url.href,new Set());
    urls.get(url.href).add(f);
  }
}
const list=[...urls].map(([url,files])=>({url,usedIn:[...files]}));
let cursor=0,results=[];
async function inspect({url,usedIn}){
  const start=Date.now();let status=0,finalUrl=url,error="";
  try{
    const r=await fetch(url,{method:"HEAD",redirect:"follow",signal:AbortSignal.timeout(10000),headers:{"user-agent":"InternacionalizaAcademicLinkCheck/1.0"}});
    status=r.status;finalUrl=r.url;
    if([405,501].includes(status)){
      const g=await fetch(url,{method:"GET",redirect:"follow",signal:AbortSignal.timeout(10000)});
      status=g.status;finalUrl=g.url;await g.body?.cancel();
    }
  }catch(e){error=String(e.message||e).slice(0,160)}
  const result=status===404||status===410?"NOT_FOUND":
      status>=200&&status<400?"OK":"UNVERIFIED";
  return {result,status,url,finalUrl,usedIn,error,durationMs:Date.now()-start};
}
async function worker(){while(cursor<list.length){const i=cursor++;results[i]=await inspect(list[i]);}}
(async()=>{
  await Promise.all(Array.from({length:8},()=>worker()));
  const stat={checked:results.length,ok:results.filter(x=>x.result==="OK").length,
    missing:results.filter(x=>x.result==="NOT_FOUND").length,
    unverified:results.filter(x=>x.result==="UNVERIFIED").length};
  fs.writeFileSync("qa-links-report.json",JSON.stringify({checkedAt:new Date().toISOString(),stats:stat,results},null,2));
  console.log("Links externos auditados:",JSON.stringify(stat));
  for(const x of results.filter(x=>x.result!=="OK"))console.log(x.result,x.status,x.url,x.error);
  console.log("Nota: 403, 429, 5xx e timeouts nao comprovam link quebrado; confirmar no browser.");
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,"### Auditoria de links institucionais\n\n"+JSON.stringify(stat)+"\n\n**Links 403/5xx/timeout nao devem ser interpretados como quebrados sem verificação manual.**\n");
})().catch(e=>{console.error(e);process.exitCode=1});

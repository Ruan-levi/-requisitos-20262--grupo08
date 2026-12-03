/* Comunicados fictícios do gestor, visíveis somente neste navegador. */
(function(){
 "use strict";
 const root=document.getElementById("publicList");
 const client=window.PortalDemoAuth.createClient();
 const ui=text=>window.PortalAccountLocale?.t(text)||text;
 const mk=(tag,value)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=value;return el;};
 async function render(){
   root.replaceChildren();
   const notice=mk("p","As publicações desta página são exclusivamente demonstrativas e locais. Elas não são enviadas à Unifor, à DRI ou a outros dispositivos.");
   notice.className="notification warning";root.append(notice);
   try{
     const items=await client.publishedEditorial();
     if(!items.length){
       const box=mk("div");box.className="panel";
       box.append(mk("h2","Nenhuma publicação simulada ainda"));
       box.append(mk("p","Entre no perfil de gestor, crie um comunicado com status Publicado e volte aqui para vê-lo neste mesmo navegador."));
       const a=mk("a","Acessar o gestor demonstrativo →");a.href="./conta.html";box.append(a);
       root.append(box);return;
     }
     for(const item of items){
       const box=mk("article");box.className="panel";box.style.marginBottom="14px";
       box.append(mk("h2",item.title));
       box.append(mk("p",item.body));
       const kind=({edital:"Aviso de edital",orientacao:"Orientação acadêmica",comunicado:"Comunicado"}[item.kind]||"Comunicado");
       const badge=mk("small",kind+" · Publicado na demonstração · não oficial");box.append(badge);
       const source=mk("a","Consultar fonte de referência ↗");source.href=item.source_url;
       source.rel="noopener noreferrer";source.target="_blank";
       source.style.display="block";source.style.marginTop="10px";box.append(source);
       root.append(box);
     }
   }catch(e){const p=mk("p","Não foi possível ler as publicações locais: "+e.message);p.className="notification error";root.append(p);}
 }
 window.addEventListener("portal:language",render);
 render();
})();

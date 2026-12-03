/* Cadastro e login fictícios apenas neste navegador; sem autenticação institucional. */
(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const client=window.PortalDemoAuth.createClient();
  let identity=null;
  let favoriteIds=new Set();
  let editorialCache=[];
  let editingEditorialId=null;
  let lastMessage='';
  const ui=text=>window.PortalAccountLocale?.t(text)||text;
  const selects=$("favoriteDestination");
  const labels=new Map([...selects.options].map(opt=>[opt.value,opt.textContent]));
  function visible(element,show){element.hidden=!show;}
  function message(text,error=false){
    const box=$("authStatus");
    lastMessage=text;
    box.textContent=ui(text);
    box.classList.toggle("error",error);
    visible(box,!!text);
  }
  function busy(form,value){
    [...form.querySelectorAll("button,input,select,textarea")].forEach(input=>{input.disabled=value;});
  }
  function switchTab(which){
    const login=which==="login";
    visible($("loginPanel"),login);
    visible($("registerPanel"),!login);
    document.querySelectorAll("[data-tab]").forEach(button=>{
      const selected=button.dataset.tab===which;
      button.classList.toggle("selected",selected);
      button.setAttribute("aria-selected",String(selected));
    });
    message("");
  }
  document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
  function roleText(role){return ui(role==="docente"?"Professor / docente":role==="administrador"?"Administrador / gestor":"Aluno");}
  function openPortal(role){
    if(role==="aluno")window.location.assign("./index.html#/meu-intercambio");
    else window.location.assign("./index.html#inicio");
  }
  $("registerRole").addEventListener("change",event=>{
    const role=event.target.value;
    $("roleHelp").textContent=ui(role==="administrador"?
      "O perfil gestor demonstra triagem, respostas, andamento e comunicados, sem autorização institucional.":
      role==="docente"?"Área acadêmica para docentes, pesquisa e interesses pessoais. O perfil é autodeclarado.":"Área do estudante, com favoritos e checklist salvos na sua conta.");
  });
  function renderFavorites(){
    const ul=$("favoritesList");ul.replaceChildren();
    if(!favoriteIds.size){
      const li=document.createElement("li");
      li.textContent=ui("Nenhuma universidade salva ainda.");
      ul.append(li);return;
    }
    for(const id of [...favoriteIds].sort()){
      const li=document.createElement("li");
      const a=document.createElement("a");
      a.href="./index.html#/destinos/"+encodeURIComponent(id);
      a.textContent=[...selects.options].find(option=>option.value===id)?.textContent||labels.get(id)||id;
      const remove=document.createElement("button");
      remove.type="button";remove.textContent=ui("Remover");
      remove.addEventListener("click",async()=>{
        remove.disabled=true;
        try{await client.saveFavorite(id,false);favoriteIds.delete(id);renderFavorites();}
        catch(e){message(e.message,true);remove.disabled=false;}
      });
      li.append(a,remove);ul.append(li);
    }
  }
  async function refreshFavorites(){
    favoriteIds=new Set(await client.favorites());
    renderFavorites();
  }
  async function refreshProgress(){
    const list=await client.progress();
    const set=new Map(list.map(row=>[row.check_key,row.completed]));
    document.querySelectorAll("[data-check]").forEach(input=>{input.checked=!!set.get(input.dataset.check);});
  }
  function renderEditorialList(items){
    editorialCache=items;
    const box=$("editorialList");box.replaceChildren();
    const h=document.createElement("h3");h.textContent=ui("Conteúdos registrados");box.append(h);
    if(!items.length){const p=document.createElement("p");p.textContent=ui("Nenhum conteúdo editorial registrado.");box.append(p);return;}
    for(const item of items){
      const div=document.createElement("article");div.className="editor-item";
      const title=document.createElement("strong");title.textContent=({edital:"Aviso de edital",orientacao:"Orientação acadêmica",comunicado:"Comunicado"}[item.kind]||"Comunicado")+" · "+item.title;
      const status=document.createElement("small");status.textContent=ui("Status:")+" "+item.status;
      const body=document.createElement("p");body.textContent=item.body;
      const source=document.createElement("a");source.textContent="Fonte informada ↗";source.href=item.source_url;source.target="_blank";source.rel="noopener noreferrer";
      div.append(title,status,body,source);
      const buttons=document.createElement("div");
      for(const [value,label] of [["rascunho","Rascunho"],["revisao","Enviar à revisão"],["publicado","Publicar"]]){
        if(value===item.status)continue;
        const button=document.createElement("button");button.className="secondary";button.type="button";button.textContent=ui(label);
        button.addEventListener("click",async()=>{
          button.disabled=true;
          try{await client.updateEditorial(item.id,value);await refreshEditorial();message("Situação editorial atualizada.");}
          catch(e){message(e.message,true);button.disabled=false;}
        });
        buttons.append(button);
      }
      const editButton=document.createElement("button");editButton.className="secondary";editButton.type="button";editButton.textContent="Editar texto";
      editButton.addEventListener("click",()=>{
        editingEditorialId=item.id;
        $("editorialTitle").value=item.title;$("editorialBody").value=item.body;
        $("editorialSource").value=item.source_url;$("editorialStatus").value=item.status;$("editorialKind").value=item.kind||"comunicado";
        $("editorialForm").querySelector('button[type="submit"]').textContent="Salvar edição do comunicado";
        $("editorialForm").scrollIntoView({block:"start",behavior:"smooth"});
        message("Editando comunicado demonstrativo: "+item.title);
      });
      buttons.append(editButton);
      const deleteButton=document.createElement("button");deleteButton.className="secondary";deleteButton.type="button";deleteButton.textContent="Excluir comunicado";
      deleteButton.addEventListener("click",async()=>{
        if(!window.confirm("Excluir este comunicado fictício do navegador?"))return;
        deleteButton.disabled=true;
        try{
          await client.deleteEditorial(item.id);
          if(editingEditorialId===item.id){editingEditorialId=null;$("editorialForm").reset();}
          await refreshEditorial();message("Comunicado excluído da demonstração.");
        }catch(e){message(e.message,true);deleteButton.disabled=false;}
      });
      buttons.append(deleteButton);
      div.append(buttons);box.append(div);
    }
  }
  async function refreshEditorial(){renderEditorialList(await client.editorial());}
  async function showIdentity(account){
    identity=account;
    visible($("authGuest"),false);visible($("authDashboard"),true);
    $("accountGreeting").textContent=ui("Olá,")+" "+account.name+"!";
    $("accountDetails").textContent=ui("Perfil:")+" "+(account.isAdmin?ui("Gestor autorizado"):account.isDemoManager?ui("Gestor demonstrativo (sem autorização real)"):roleText(account.role));
    const canEdit=!!(account.isAdmin||account.isDemoManager);
    const isStudent=account.role==="aluno"&&!canEdit;
    $("accountMessages").textContent=ui(isStudent?"Meus pedidos e respostas →":"Abrir a aba Comunicação no portal →");
    $("adminModeLabel").textContent=ui(account.isDemoManager?"GESTÃO DEMONSTRATIVA · SOMENTE NO NAVEGADOR":"GESTÃO AUTORIZADA");
    visible($("teacherSection"),account.role==="docente");
    visible($("adminPending"),account.requestedRole==="administrador"&&!account.isAdmin&&!account.isDemoManager);
    visible($("adminSection"),canEdit);
    visible($("personalTools"),account.role==="aluno"&&!account.isDemoManager);
    try{
      await Promise.all([refreshFavorites(),refreshProgress(),...(canEdit?[refreshEditorial()]:[])]);
    }catch(e){message("Sua conta foi autenticada, mas há dados indisponíveis: "+e.message,true);}
  }
  const demoCredentials={
    aluno:{email:"aluno@demo.com",password:"Aluno@12345"},
    docente:{email:"docente@demo.com",password:"Docente@12345"},
    gestor:{email:"gestor@demo.com",password:"Gestor@12345"}
  };
  document.querySelectorAll("[data-demo-fill]").forEach(button=>{
    button.addEventListener("click",()=>{
      const preset=demoCredentials[button.dataset.demoFill];
      if(!preset)return;
      switchTab("login");
      $("loginEmail").value=preset.email;
      $("loginPassword").value=preset.password;
      $("loginForm").querySelector('button[type="submit"]').focus();
    });
  });
  $("loginForm").addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;
    busy(form,true);message("");
    try{
      const account=await client.login({email:$("loginEmail").value,password:$("loginPassword").value});
      $("loginPassword").value="";
      openPortal(account.isDemoManager?"administrador":account.role);
    }catch(e){message(e.message,true);}
    finally{busy(form,false);}
  });
  $("registerForm").addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;
    if($("registerPassword").value!==$("registerConfirm").value){message("As senhas não coincidem.",true);return;}
    busy(form,true);message("");
    try{
      const result=await client.register({
        name:$("registerName").value,email:$("registerEmail").value,
        password:$("registerPassword").value,role:$("registerRole").value
      });
      form.reset();
      $("registerPassword").value="";$("registerConfirm").value="";
      if(client.session){openPortal(result.roleRequested);return;}
      message("Conta fictícia criada somente neste navegador. Não utilize dados ou senhas pessoais.");
    }catch(e){message(e.message,true);}
    finally{busy(form,false);}
  });
  $("logoutButton").addEventListener("click",async()=>{
    await client.logout();identity=null;
    visible($("authGuest"),true);visible($("authDashboard"),false);
    switchTab("login");message("Você saiu da demonstração.");
  });
  $("addFavorite").addEventListener("click",async()=>{
    const id=selects.value;
    if(favoriteIds.has(id)){message("Esta universidade já está na sua lista.");return;}
    const button=$("addFavorite");button.disabled=true;
    try{await client.saveFavorite(id,true);favoriteIds.add(id);renderFavorites();message("Universidade salva na sua conta.");}
    catch(e){message(e.message,true);}
    finally{button.disabled=false;}
  });
  $("checklist").addEventListener("change",async event=>{
    const input=event.target;if(!input.matches("[data-check]"))return;
    input.disabled=true;
    try{await client.saveProgress(input.dataset.check,input.checked);message("Checklist atualizado.");}
    catch(e){input.checked=!input.checked;message(e.message,true);}
    finally{input.disabled=false;}
  });
  $("editorialForm").addEventListener("submit",async event=>{
    event.preventDefault();if(!identity?.isAdmin&&!identity?.isDemoManager){message("Acesso administrativo não autorizado.",true);return;}
    const form=event.currentTarget;busy(form,true);
    try{
      const values={title:$("editorialTitle").value,body:$("editorialBody").value,
        sourceUrl:$("editorialSource").value,status:$("editorialStatus").value,kind:$("editorialKind").value};
      if(editingEditorialId)await client.editEditorial(editingEditorialId,values);
      else await client.createEditorial(values);
      const wasEditing=!!editingEditorialId;editingEditorialId=null;
      form.reset();form.querySelector('button[type="submit"]').textContent="Salvar conteúdo";
      await refreshEditorial();message(wasEditing?"Comunicado fictício atualizado.":"Comunicado fictício salvo. Consulte a página de publicações demonstrativas neste mesmo navegador.");
    }catch(e){message(e.message,true);}
    finally{busy(form,false);}
  });
  async function start(){
    visible($("authUnavailable"),true);
    try{const current=await client.restore();if(current)await showIdentity(current);}
    catch(e){message("Não foi possível restaurar a sessão: "+e.message,true);}
  }
  window.addEventListener('portal:language',()=>{
    $("registerRole").dispatchEvent(new Event('change'));
    if(identity){
      $("accountGreeting").textContent=ui("Olá,")+" "+identity.name+"!";
      $("accountDetails").textContent=ui("Perfil:")+" "+(identity.isAdmin?ui("Gestor autorizado"):identity.isDemoManager?ui("Gestor demonstrativo (sem autorização real)"):roleText(identity.role));
      renderFavorites();
      if(identity.isAdmin||identity.isDemoManager)renderEditorialList(editorialCache);
    }
    if(lastMessage && !$("authStatus").hidden)$("authStatus").textContent=ui(lastMessage);
  });
  start();
})();

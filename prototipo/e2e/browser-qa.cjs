/* QA real em Chromium: desktop, mobile, navegação e contas locais.
 * Execute via GitHub Actions. Não usa conta institucional ou senhas reais.
 */
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
  const base=process.env.QA_BASE_URL||"http://127.0.0.1:8765";
  const browser=await chromium.launch({headless:true});
  const failures=[];let screenshots=0;
  async function scenario(name,fn){
    try{await fn();console.log("PASS",name)}
    catch(err){failures.push({name,error:err.message});console.error("FAIL",name,err.message)}
  }
  const context=await browser.newContext({viewport:{width:1366,height:768},acceptDownloads:true});
  const page=await context.newPage();
  const browserErrors=[];
  page.on("pageerror",e=>browserErrors.push(e.message));
  const unexpectedRemoteApiCalls=[];
  page.on("request",request=>{
    if(/\/(?:v1\/(?:signin|signup|token)|graphql|api\/(?:auth|session|messages))\b/i.test(request.url()))unexpectedRemoteApiCalls.push(request.url());
  });
  await scenario("portal inicial",async()=>{
    const response=await page.goto(base+"/index.html#/painel",{waitUntil:"domcontentloaded"});
    assert.equal(response.status(),200);
    await page.waitForTimeout(700);
    assert.match(await page.title(),/internacionaliza|portal|international/i);
    assert.ok((await page.locator("body").innerText()).length>300);
    await page.screenshot({path:"qa-portal-desktop.png",fullPage:true});screenshots++;
  });
  await scenario("catalogo e Salamanca",async()=>{
    await page.goto(base+"/index.html#/destinos",{waitUntil:"domcontentloaded"});
    await page.waitForTimeout(600);
    assert.match(await page.locator("body").innerText(),/Salamanca/);
    await page.goto(base+"/index.html#/destinos/salamanca",{waitUntil:"domcontentloaded"});
    await page.waitForTimeout(500);
    assert.match(await page.locator("body").innerText(),/Universidad de Salamanca/);
  });
  async function portalLogin(role){
    await page.goto(base+"/index.html#inicio",{waitUntil:"domcontentloaded"});
    const desktopLogin=page.locator('.header-actions [data-portal-account]');
    if(await desktopLogin.isVisible())await desktopLogin.click();
    else{
      await page.locator("#menuButton").click();
      await page.locator(".site-header .main-nav.is-open .mobile-account-link").click();
    }
    await page.waitForURL(url=>url.pathname.endsWith("/conta.html"));
    // Perfis fictícios ficam em uma área recolhida, sem senha na página.
    await page.locator("#demoAccess summary").click();
    await page.locator('[data-demo-fill="'+role+'"]').click();
    const email=role+"@demo.com";
    assert.equal(await page.locator("#loginEmail").inputValue(),email);
    assert.ok((await page.locator("#loginPassword").inputValue()).length>=10);
    await page.locator('#loginForm button[type="submit"]').click();
    const afterLogin=role==="aluno"?"#/meu-intercambio":"#inicio";
    await page.waitForURL(url=>url.pathname.endsWith("/index.html")&&url.hash===afterLogin,{timeout:12000});
    if(role==="aluno")await page.locator("#studentFavorites").waitFor();
    await page.waitForFunction(()=>document.querySelector('.site-header .main-nav [data-portal-private]')?.hidden===false,{timeout:12000});
    const desktopMessages=page.locator('.header-actions [data-portal-private]');
    if(await desktopMessages.isVisible())await desktopMessages.click();
    else{
      await page.locator("#menuButton").click();
      await page.locator('.site-header .main-nav.is-open a[href="#/comunicacao"]').click();
    }
    await page.waitForURL(url=>url.hash==="#/comunicacao");
    await page.locator("#portalCommunication h2").first().waitFor({state:"visible"});
  }
  async function portalLogout(){
    await page.locator('[data-portal-logout]').click();
    await page.waitForURL(url=>url.hash==="#inicio");
    assert.equal(await page.locator('.header-actions [data-portal-private]').isVisible(),false);
  }
  await scenario("login real de formulario e mensagens para destinatarios separados",async()=>{
    await page.goto(base+"/conta.html",{waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("#demoAccess").getAttribute("open"),null);
    assert.doesNotMatch(await page.locator("body").innerText(),/aluno@demo\.com|Docente@12345|Gestor@12345/);
    await page.screenshot({path:"qa-login-discreto.png",fullPage:true});screenshots++;
    await page.getByRole("link",{name:"Continuar como visitante"}).click();
    await page.getByRole("heading",{name:"Área do visitante"}).waitFor();
    await page.locator('.header-actions [data-portal-private]').waitFor({state:"hidden"});
    assert.equal(await page.locator('.header-actions [data-portal-account]').isVisible(),true);
    await page.goto(base+"/index.html#/comunicacao",{waitUntil:"domcontentloaded"});
    await page.getByRole("heading",{name:"Você está na área de visitante"}).waitFor();
    assert.equal(await page.getByRole("button",{name:"Enviar pedido"}).count(),0);
    await page.goto(base+"/index.html#/meu-intercambio",{waitUntil:"domcontentloaded"});
    await page.getByRole("heading",{name:"Área pessoal do aluno"}).waitFor();
    assert.equal(await page.locator("#studentFavorites").count(),0);
    await portalLogin("aluno");
    await page.goto(base+"/index.html#inicio",{waitUntil:"domcontentloaded"});
    await page.locator("#profileHighlights .ps-home-card").first().waitFor({state:"visible",timeout:10000});
    assert.match(await page.locator("#profileHighlights").innerText(),/Meu Intercâmbio/);
    await page.screenshot({path:"qa-home-perfil-aluno.png",fullPage:true});screenshots++;
    await page.goto(base+"/index.html#/comunicacao",{waitUntil:"domcontentloaded"});
    assert.match(await page.locator("#portalCommunication h2").first().innerText(),/Portal de mensagens do aluno/);
    const ask=page.locator(".pc-request-compose form");
    await ask.locator("select").nth(0).selectOption("docente");
    await ask.locator("select").nth(1).selectOption("academico");
    await ask.locator("input").fill("Consulta acadêmica exclusiva ao docente");
    await ask.locator("textarea").fill("Professor, poderia orientar o processo de equivalência de matérias?");
    await ask.locator('button[type="submit"]').click();
    await page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao docente"}).waitFor();
    const ask2=ask;
    await ask2.locator("select").nth(0).selectOption("gestor");
    await ask2.locator("select").nth(1).selectOption("academico");
    await ask2.locator("input").fill("Consulta acadêmica exclusiva ao gestor");
    await ask2.locator("textarea").fill("Gestor, poderia orientar o andamento da minha solicitação fictícia?");
    await ask2.locator('button[type="submit"]').click();
    await page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao gestor"}).waitFor();
    const search=page.getByRole("searchbox",{name:"Pesquisar conversas"});
    await search.fill("exclusiva ao gestor");
    assert.equal(await page.locator("#messagesInboxResults .pc-request").count(),1);
    await search.clear();
    await page.getByRole("link",{name:"Abrir Meu Intercâmbio",exact:true}).click();
    await page.locator("#studentInterestForm").waitFor();
    await page.locator("#studentSaveFavorite select").selectOption("salamanca");
    await page.locator("#studentSaveFavorite button[type=submit]").click();
    await page.locator("#studentFavorites").getByText("Universidad de Salamanca").first().waitFor();
    await page.locator("#studentCompare .ps-compare-selects select").first().selectOption("salamanca");
    await page.locator("#studentCompare .ps-compare-selects select").nth(1).selectOption("porto");
    assert.equal(await page.locator("#studentCompare .ps-compare-card").count(),2);
    await page.screenshot({path:"qa-meu-intercambio.png",fullPage:true});screenshots++;
    await page.locator("#studentInterestForm select").first().selectOption({label:"Universidade do Porto"});
    await page.locator("#studentInterestForm textarea").fill("Gostaria de estudar disciplinas de computação no exterior.");
    await page.locator('#studentInterestForm button[type="submit"]').click();
    await page.locator("#studentInterest").getByText("Universidade do Porto").last().waitFor();
    await page.getByRole("link",{name:"Meus pedidos e respostas",exact:true}).click();
    await page.screenshot({path:"qa-portal-aluno-comunicacao.png",fullPage:true});screenshots++;
    await portalLogout();

    await portalLogin("docente");
    const bodyDoc=await page.locator("#portalCommunication").innerText();
    assert.match(bodyDoc,/Consulta acadêmica exclusiva ao docente/);
    assert.doesNotMatch(bodyDoc,/Consulta acadêmica exclusiva ao gestor/);
    const teacherTicket=page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao docente"});
    await teacherTicket.locator("summary").click();
    await teacherTicket.locator("textarea").fill("Orientação do docente: consulte o plano de estudos e a coordenação.");
    await teacherTicket.locator('button[type="submit"]').click();
    const teacherApp=page.locator("#portalCommunication .pc-ticket").filter({hasText:"Universidade do Porto"}).last();
    await teacherApp.locator("textarea").fill("Parecer do docente: conferir equivalência com a coordenação.");
    await teacherApp.locator('button[type="submit"]').click();
    await page.screenshot({path:"qa-portal-docente-comunicacao.png",fullPage:true});screenshots++;
    await portalLogout();

    await portalLogin("gestor");
    const bodyManager=await page.locator("#portalCommunication").innerText();
    assert.match(bodyManager,/Consulta acadêmica exclusiva ao gestor/);
    assert.doesNotMatch(bodyManager,/Consulta acadêmica exclusiva ao docente/);
    const managerTicket=page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao gestor"});
    await managerTicket.locator("summary").click();
    await managerTicket.locator("textarea").fill("Resposta do gestor: consulte os canais institucionais oficiais.");
    await managerTicket.locator('button[type="submit"]').click();
    const managerApp=page.locator("#portalCommunication .pc-ticket").filter({hasText:"Universidade do Porto"}).last();
    await managerApp.locator(".pc-controls select").selectOption("ajuste_solicitado");
    await managerApp.getByRole("button",{name:"Atualizar candidatura"}).click();
    await page.screenshot({path:"qa-portal-gestor-comunicacao.png",fullPage:true});screenshots++;
    await page.locator('.header-actions [data-portal-account]').click();
    await page.locator("#adminSection").waitFor({state:"visible",timeout:10000});
    await page.locator("#editorialTitle").fill("Comunicado de demonstracao da DRI");
    await page.locator("#editorialBody").fill("Este comunicado é fictício e serve para mostrar a gestão editorial no protótipo.");
    await page.locator("#editorialSource").fill("https://unifor.br/dri/contatos");
    await page.locator("#editorialStatus").selectOption("publicado");
    await page.locator('#editorialForm button[type="submit"]').click();
    await page.goto(base+"/publicacoes.html",{waitUntil:"domcontentloaded"});
    await page.getByText("Comunicado de demonstracao da DRI").waitFor();
    await page.goto(base+"/index.html#/comunicacao",{waitUntil:"domcontentloaded"});
    await page.locator("#portalCommunication h2").first().waitFor();
    await portalLogout();

    await portalLogin("aluno");
    await teacherTicket.getByText("Resposta nova",{exact:true}).waitFor();
    await managerTicket.getByText("Resposta nova",{exact:true}).waitFor();
    await teacherTicket.locator("summary").click();
    await teacherTicket.getByText(/Orientação do docente: consulte o plano de estudos/).waitFor();
    await teacherTicket.getByText("Resposta nova",{exact:true}).waitFor({state:"detached"});
    await managerTicket.locator("summary").click();
    await managerTicket.getByText(/Resposta do gestor: consulte os canais institucionais/).waitFor();
    await managerTicket.getByText("Resposta nova",{exact:true}).waitFor({state:"detached"});
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#portalCommunication h2").first().waitFor();
    assert.equal(await managerTicket.getByText("Resposta nova",{exact:true}).count(),0);
    await managerTicket.locator("summary").click();
    await managerTicket.getByText(/Resposta do gestor/).waitFor();
    await page.getByRole("link",{name:"Abrir Meu Intercâmbio",exact:true}).click();
    await page.locator("#studentInterest").getByText(/Parecer do docente: conferir equivalência/).waitFor();
    await page.locator("#studentInterest").getByText("Ajustes solicitados",{exact:true}).waitFor();
  });
  await scenario("perfis distintos e CRUD ficticio do gestor sem afetar documentacao",async()=>{
    await page.goto(base+"/index.html#inicio",{waitUntil:"domcontentloaded"});
    await page.locator('[data-portal-logout]').click();
    await portalLogin("aluno");
    await page.getByRole("link",{name:"Abrir Meu Intercâmbio",exact:true}).click();
    const planner=page.locator("#studentPersonalPlan");
    await planner.waitFor({state:"visible",timeout:9000});
    assert.equal(await page.locator("#facultyOverview").count(),0);
    assert.equal(await page.locator(".header-actions [data-portal-admin]").isVisible(),false);
    await planner.locator("#studentPlanForm input[type=text]").fill("Conferir documentação para intercâmbio");
    await planner.locator("#studentPlanForm input[type=date]").fill("2027-07-15");
    await planner.locator("#studentPlanForm button[type=submit]").click();
    const task=page.locator("#studentPersonalPlan .pc-plan-task").filter({hasText:"Conferir documentação para intercâmbio"});
    await task.locator('input[type="checkbox"]').click();
    await task.locator('input[type="checkbox"]:checked').waitFor();
    await page.screenshot({path:"qa-planejamento-aluno.png",fullPage:true});screenshots++;
    await portalLogout();
    await portalLogin("docente");
    await page.goto(base+"/index.html#/area-docente",{waitUntil:"domcontentloaded"});
    await page.locator("#facultyInboxSummary").waitFor({state:"visible"});
    assert.match(await page.locator("#facultyInboxSummary").innerText(),/Lucas Monteiro/);
    await page.locator('#facultyDraftForm input[type="text"]').fill("Orientação para equivalência de créditos");
    await page.locator("#facultyDraftForm textarea").fill("Conferir e comparar os programas das disciplinas com a coordenação antes de qualquer decisão.");
    await page.locator('#facultyDraftForm input[type="url"]').fill("https://unifor.br/dri/contatos");
    await page.locator('#facultyDraftForm button[type="submit"]').click();
    await page.locator("#facultyDraftList").getByText("Orientação para equivalência de créditos").waitFor();
    await page.screenshot({path:"qa-area-docente.png",fullPage:true});screenshots++;
    await page.goto(base+"/index.html#/comunicacao",{waitUntil:"domcontentloaded"});
    await page.locator("#facultyOverview").waitFor({state:"visible"});
    assert.equal(await page.locator("#studentPersonalPlan").count(),0);
    assert.match(await page.locator("#portalCommunication").innerText(),/Lucas Monteiro/);
    const lucas=page.locator("#portalCommunication .pc-ticket").filter({hasText:"Orientação para equivalência de disciplinas"});
    await lucas.locator("summary").click();
    await lucas.locator(".pc-controls select").selectOption("em_atendimento");
    await lucas.getByRole("button",{name:"Atualizar situação"}).click();
    assert.match(await page.locator("#portalCommunication").innerText(),/Em atendimento/);
    await page.screenshot({path:"qa-atendimentos-docente.png",fullPage:true});screenshots++;
    await portalLogout();
    await portalLogin("gestor");
    await page.locator("#managerOverview").waitFor({state:"visible"});
    await page.locator(".header-actions [data-portal-admin]").click();
    await page.waitForURL(url=>url.hash==="#/administracao");
    await page.locator("#managerAcademicDrafts").waitFor({state:"visible"});
    const review=page.locator("#managerDraftList .ps-inbox-item").filter({hasText:"Orientação para equivalência de créditos"});
    await review.getByRole("button",{name:"Converter em rascunho editorial"}).click();
    await review.getByText("Rascunho criado").waitFor();
    const form=page.locator("#agreementEditorForm");
    await form.locator('[name="name"]').fill("Instituto Acadêmico Atlântico (demo)");
    await form.locator('[name="country"]').fill("Portugal");
    await form.locator('[name="city"]').fill("Lisboa");
    await form.locator('[name="field"]').selectOption("geral");
    await form.locator('[name="description"]').fill("Registro fictício para demonstrar a administração de um convênio no portal.");
    await form.locator('[name="stepsText"]').fill("Conferir os editais atuais na DRI.\nConsultar a coordenação.\nLer o portal da universidade.");
    await form.locator('[name="source"]').fill("https://unifor.br/dri/convenios");
    await form.locator('[name="process"]').fill("https://www.up.pt/");
    await form.getByRole("button",{name:"Adicionar referência"}).click();
    let item=page.locator("#portalAdmin .pc-admin-record").filter({hasText:"Instituto Acadêmico Atlântico (demo)"});
    await item.waitFor({state:"visible"});
    await item.getByRole("button",{name:"Editar"}).click();
    await page.locator('#agreementEditorForm [name="name"]').fill("Instituto Acadêmico Atlântico Editado");
    await page.locator("#agreementEditorForm").getByRole("button",{name:"Salvar edição local"}).click();
    await page.screenshot({path:"qa-administracao-gestor.png",fullPage:true});screenshots++;
    await page.goto(base+"/index.html#/destinos",{waitUntil:"domcontentloaded"});
    await page.locator("#xpDestinationResults").getByText("Instituto Acadêmico Atlântico Editado").waitFor();
    await page.goto(base+"/index.html#/universidades",{waitUntil:"domcontentloaded"});
    await page.locator("#xpUniResults").getByText("Instituto Acadêmico Atlântico Editado").waitFor();
    await page.goto(base+"/index.html#/documentos",{waitUntil:"domcontentloaded"});
    assert.match(await page.locator("#xpContent").innerText(),/Documentos|Documentação/);
    await page.goto(base+"/index.html#/processo",{waitUntil:"domcontentloaded"});
    assert.match(await page.locator("#xpContent").innerText(),/Processo|Etapas|processo/);
    await page.goto(base+"/index.html#/administracao",{waitUntil:"domcontentloaded"});
    item=page.locator("#portalAdmin .pc-admin-record").filter({hasText:"Instituto Acadêmico Atlântico Editado"});
    page.once("dialog",dialog=>dialog.accept());
    await item.getByRole("button",{name:"Excluir"}).click();
    await page.locator("#portalAdmin .pc-admin-record").filter({hasText:"Instituto Acadêmico Atlântico Editado"}).waitFor({state:"detached"});
    // Editar registro original não pode apagar o passo a passo especial de Salamanca.
    const salamancaBefore=page.locator("#portalAdmin .pc-admin-record").filter({hasText:"Universidad de Salamanca"}).first();
    await salamancaBefore.getByRole("button",{name:"Editar"}).click();
    await page.locator('#agreementEditorForm [name="city"]').fill("Salamanca");
    await page.locator('#agreementEditorForm [name="description"]').fill("Descrição complementada pelo gestor, somente neste navegador.");
    await page.locator("#agreementEditorForm").getByRole("button",{name:"Salvar edição local"}).click();
    await page.goto(base+"/index.html#/destinos/salamanca",{waitUntil:"domcontentloaded"});
    assert.match(await page.locator("#xpContent").innerText(),/Descrição complementada pelo gestor/);
    assert.equal(await page.locator(".xp-campus-timeline li").count(),6);
    await page.goto(base+"/index.html#/administracao",{waitUntil:"domcontentloaded"});
    const original=page.locator("#portalAdmin .pc-admin-record").filter({hasText:"Universidad de Salamanca"}).first();
    page.once("dialog",dialog=>dialog.accept());
    await original.getByRole("button",{name:"Ocultar"}).click();
    await page.goto(base+"/index.html#/destinos",{waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("#xpDestinationResults .xp-destination-card").filter({hasText:"Universidad de Salamanca"}).count(),0);
    await page.goto(base+"/index.html#/administracao",{waitUntil:"domcontentloaded"});
    const hidden=page.locator("#portalAdmin .pc-admin-record").filter({hasText:"Universidad de Salamanca"}).first();
    page.once("dialog",dialog=>dialog.accept());
    await hidden.getByRole("button",{name:"Restaurar"}).click();
    await page.goto(base+"/index.html#/destinos",{waitUntil:"domcontentloaded"});
    await page.locator("#xpDestinationResults .xp-destination-card").filter({hasText:"Universidad de Salamanca"}).waitFor();
    await portalLogout();
    await page.goto(base+"/index.html#/administracao",{waitUntil:"domcontentloaded"});
    await page.getByText("Acesso exclusivo do gestor demonstrativo").waitFor();
    assert.equal(await page.locator(".header-actions [data-portal-admin]").isVisible(),false);
    await portalLogin("aluno");
    await page.getByRole("link",{name:"Abrir Meu Intercâmbio",exact:true}).click();
    const stored=page.locator("#studentPersonalPlan .pc-plan-task").filter({hasText:"Conferir documentação para intercâmbio"});
    assert.equal(await stored.locator('input[type="checkbox"]').isChecked(),true);
  });
  await scenario("preferencias de idioma e tema",async()=>{
    await page.goto(base+"/index.html#/painel",{waitUntil:"domcontentloaded"});
    await page.locator("[data-portal-language]").first().selectOption("en");
    assert.equal(await page.locator("html").getAttribute("lang"),"en");
    await page.locator("[data-portal-language]").first().selectOption("es");
    assert.equal(await page.locator("html").getAttribute("lang"),"es");
    const before=await page.locator("html").getAttribute("data-theme");
    await page.locator("[data-portal-theme]").first().click();
    const after=await page.locator("html").getAttribute("data-theme");
    assert.notEqual(after,before);
    await page.locator("[data-portal-language]").first().selectOption("pt");
  });
  await scenario("layout mobile",async()=>{
    await page.setViewportSize({width:390,height:844});
    await page.goto(base+"/index.html#/painel",{waitUntil:"domcontentloaded"});
    await page.waitForTimeout(500);
    await page.screenshot({path:"qa-portal-mobile.png",fullPage:true});screenshots++;
    assert.ok((await page.locator("body").innerText()).length>200);
    await page.goto(base+"/index.html#/comunicacao",{waitUntil:"domcontentloaded"});
    await page.locator("#portalCommunication h2").first().waitFor({state:"visible",timeout:10000});
    const sidenav=await page.locator(".xp-sidenav").boundingBox();
    const heading=await page.locator(".pc-heading").boundingBox();
    assert.ok(sidenav&&heading,"Navegação e título precisam existir");
    assert.ok(sidenav.y+sidenav.height<=heading.y+3,
      "A navegação horizontal não pode sobrepor o título da Comunicação");
    const alertStyle=await page.locator(".pc-heading .pc-alert").evaluate(node=>({
      bg:getComputedStyle(node).backgroundColor,color:getComputedStyle(node).color
    }));
    if((await page.locator("html").getAttribute("data-theme"))==="dark"){
      assert.equal(alertStyle.bg,"rgb(38, 52, 84)","O aviso precisa ter fundo escuro no tema escuro");
      assert.equal(alertStyle.color,"rgb(255, 228, 181)","Texto do aviso deve ter contraste legível");
    }
    await page.screenshot({path:"qa-comunicacao-mobile.png",fullPage:true});screenshots++;
    const width=await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:window.innerWidth}));
    assert.ok(width.page<=width.viewport+4,"A aba Comunicação não deve causar rolagem horizontal: "+JSON.stringify(width));
    await page.goto(base+"/index.html#/meu-intercambio",{waitUntil:"domcontentloaded"});
    await page.locator("#studentCompare").waitFor({state:"visible",timeout:10000});
    const studentWidth=await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:innerWidth}));
    assert.ok(studentWidth.page<=studentWidth.viewport+4,"Meu Intercâmbio não deve causar rolagem horizontal: "+JSON.stringify(studentWidth));
    await page.screenshot({path:"qa-intercambio-mobile.png",fullPage:true});screenshots++;
  });
  await scenario("painel gestor em tela de celular",async()=>{
    await page.goto(base+"/index.html#inicio",{waitUntil:"domcontentloaded"});
    await page.locator('[data-portal-logout]').click();
    await portalLogin("gestor");
    await page.goto(base+"/index.html#/administracao",{waitUntil:"domcontentloaded"});
    await page.locator("#agreementEditorForm").waitFor({state:"visible",timeout:10000});
    const box=await page.locator("#portalAdmin").boundingBox();
    assert.ok(box&&box.width>280,"Painel administrativo precisa ser renderizado no celular");
    const viewport=await page.evaluate(()=>({page:document.documentElement.scrollWidth,screen:window.innerWidth}));
    assert.ok(viewport.page<=viewport.screen+4,"Administração não pode causar rolagem horizontal: "+JSON.stringify(viewport));
    await page.screenshot({path:"qa-administracao-mobile.png",fullPage:true});screenshots++;
  });
  await scenario("sem chamadas remotas de autenticação ou mensagens",async()=>{
    assert.deepEqual(unexpectedRemoteApiCalls,[]);
  });
  await scenario("sem excecoes JavaScript",async()=>{
    assert.deepEqual(browserErrors,[]);
  });
  await browser.close();
  console.log(JSON.stringify({testedAt:new Date().toISOString(),screenshots,failures},null,2));
  if(failures.length)process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});

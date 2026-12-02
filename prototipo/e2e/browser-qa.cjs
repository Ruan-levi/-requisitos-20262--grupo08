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
    await page.locator('.header-actions [data-portal-account]').click();
    await page.waitForURL(url=>url.pathname.endsWith("/conta.html"));
    await page.locator('[data-demo-fill="'+role+'"]').click();
    const email=role+"@demo.com";
    assert.equal(await page.locator("#loginEmail").inputValue(),email);
    assert.ok((await page.locator("#loginPassword").inputValue()).length>=10);
    await page.locator('#loginForm button[type="submit"]').click();
    await page.waitForURL(url=>url.pathname.endsWith("/index.html")&&url.hash==="#inicio",{timeout:12000});
    await page.locator('.header-actions [data-portal-private]').waitFor({state:"visible",timeout:12000});
    await page.locator('.header-actions [data-portal-private]').click();
    await page.waitForURL(url=>url.hash==="#/comunicacao");
    await page.locator("#portalCommunication h2").first().waitFor({state:"visible"});
  }
  async function portalLogout(){
    await page.locator('[data-portal-logout]').click();
    await page.waitForURL(url=>url.hash==="#inicio");
    assert.equal(await page.locator('.header-actions [data-portal-private]').isVisible(),false);
  }
  await scenario("login real de formulario e mensagens para destinatarios separados",async()=>{
    await page.goto(base+"/index.html#inicio",{waitUntil:"domcontentloaded"});
    await page.locator('.header-actions [data-portal-private]').waitFor({state:"hidden"});
    assert.equal(await page.locator('.header-actions [data-portal-account]').isVisible(),true);
    await portalLogin("aluno");
    assert.match(await page.locator("#portalCommunication h2").first().innerText(),/Portal de mensagens do aluno/);
    const forms=page.locator("#portalCommunication .pc-grid .pc-form");
    const ask=forms.first();
    await ask.locator("select").nth(0).selectOption("docente");
    await ask.locator("select").nth(1).selectOption("academico");
    await ask.locator("input").fill("Consulta acadêmica exclusiva ao docente");
    await ask.locator("textarea").fill("Professor, poderia orientar o processo de equivalência de matérias?");
    await ask.locator('button[type="submit"]').click();
    await page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao docente"}).waitFor();
    const ask2=page.locator("#portalCommunication .pc-grid .pc-form").first();
    await ask2.locator("select").nth(0).selectOption("gestor");
    await ask2.locator("select").nth(1).selectOption("academico");
    await ask2.locator("input").fill("Consulta acadêmica exclusiva ao gestor");
    await ask2.locator("textarea").fill("Gestor, poderia orientar o andamento da minha solicitação fictícia?");
    await ask2.locator('button[type="submit"]').click();
    await page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao gestor"}).waitFor();
    const app=page.locator("#portalCommunication .pc-grid .pc-form").nth(1);
    await app.locator("select").nth(1).selectOption({label:"Universidade do Porto"});
    await app.locator("textarea").fill("Gostaria de estudar disciplinas de computação no exterior.");
    await app.locator('button[type="submit"]').click();
    await page.locator("#portalCommunication .pc-ticket").filter({hasText:"Universidade do Porto"}).first().waitFor();
    await page.screenshot({path:"qa-portal-aluno-comunicacao.png",fullPage:true});screenshots++;
    await portalLogout();

    await portalLogin("docente");
    const bodyDoc=await page.locator("#portalCommunication").innerText();
    assert.match(bodyDoc,/Consulta acadêmica exclusiva ao docente/);
    assert.doesNotMatch(bodyDoc,/Consulta acadêmica exclusiva ao gestor/);
    const teacherTicket=page.locator("#portalCommunication .pc-ticket").filter({hasText:"Consulta acadêmica exclusiva ao docente"});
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
    const bodyStudent=await page.locator("#portalCommunication").innerText();
    assert.match(bodyStudent,/Orientação do docente: consulte o plano de estudos/);
    assert.match(bodyStudent,/Resposta do gestor: consulte os canais institucionais/);
    assert.match(bodyStudent,/Parecer do docente: conferir equivalência/);
    assert.match(bodyStudent,/Ajustes solicitados/);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#portalCommunication h2").first().waitFor();
    assert.match(await page.locator("#portalCommunication").innerText(),/Resposta do gestor/);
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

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
  const remoteBackendRequests=[];
  page.on("request",request=>{
    if(request.url().toLowerCase().includes("nhost.")||request.url().toLowerCase().includes("hasura"))remoteBackendRequests.push(request.url());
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
  await scenario("jornada completa entre aluno docente e gestor",async()=>{
    await page.goto(base+"/conta.html",{waitUntil:"domcontentloaded"});
    assert.equal(await page.locator('[data-demo-role="aluno"]').first().isVisible(),true);
    await page.locator('[data-demo-role="aluno"]').first().click();
    await page.locator("#studentWorkspace").waitFor({state:"visible",timeout:10000});
    assert.match(await page.locator("#accountDetails").innerText(),/Aluno/);
    assert.equal(await page.locator("#facultyWorkspace").isVisible(),false);
    assert.equal(await page.locator("#managerWorkspace").isVisible(),false);
    await page.locator("#favoriteDestination").selectOption("salamanca");
    await page.locator("#addFavorite").click();
    assert.match(await page.locator("#favoritesList").innerText(),/Salamanca/);
    await page.locator('[data-check="edital"]').check();
    await page.locator("#questionCategory").selectOption("academico");
    await page.locator("#questionSubject").fill("Dúvida sobre disciplinas em intercâmbio");
    await page.locator("#questionBody").fill("Gostaria de saber como confirmar equivalências de disciplinas no intercâmbio.");
    await page.locator('#studentQuestionForm button[type="submit"]').click();
    await page.locator("#studentTickets").getByText("Dúvida sobre disciplinas em intercâmbio").waitFor();
    await page.locator("#applicationProgram").selectOption({label:"Intercâmbio acadêmico"});
    await page.locator("#applicationDestination").selectOption({label:"Universidade do Porto"});
    await page.locator("#applicationMotivation").fill("Interesse fictício em cursar disciplinas com mobilidade acadêmica.");
    await page.locator('#studentApplicationForm button[type="submit"]').click();
    await page.screenshot({path:"qa-perfil-aluno.png",fullPage:true});screenshots++;
    await page.locator('.demo-switcher [data-demo-role="docente"]').click();
    await page.locator("#facultyWorkspace").waitFor({state:"visible"});
    assert.equal(await page.locator("#studentWorkspace").isVisible(),false);
    const ticket=page.locator("#facultyTickets .workflow-card").filter({hasText:"Dúvida sobre disciplinas em intercâmbio"});
    await ticket.locator("textarea").fill("Converse com a coordenação e confira o plano de ensino da universidade.");
    await ticket.locator('button[type="submit"]').click();
    const application=page.locator("#facultyApplications .workflow-card").filter({hasText:"Universidade do Porto"});
    await application.locator("textarea").fill("Parecer acadêmico demonstrativo: verificar equivalências com o curso.");
    await application.locator('button[type="submit"]').click();
    await page.screenshot({path:"qa-perfil-docente.png",fullPage:true});screenshots++;
    await page.locator('.demo-switcher [data-demo-role="gestor"]').click();
    await page.locator("#managerWorkspace").waitFor({state:"visible"});
    assert.equal(await page.locator("#adminSection").isVisible(),true);
    assert.equal(await page.locator("#personalTools").isVisible(),false);
    const candidate=page.locator("#managerApplications .workflow-card").filter({hasText:"Universidade do Porto"});
    await candidate.locator(".workflow-controls select").selectOption("ajuste_solicitado");
    await candidate.getByRole("button",{name:"Atualizar candidatura"}).click();
    await page.locator("#editorialTitle").fill("Comunicado demonstrativo sobre intercâmbio");
    await page.locator("#editorialBody").fill("Este comunicado é um exemplo para demonstrar a publicação de conteúdo pelo gestor.");
    await page.locator("#editorialSource").fill("https://unifor.br/dri/contatos");
    await page.locator("#editorialStatus").selectOption("publicado");
    await page.locator('#editorialForm button[type="submit"]').click();
    await page.screenshot({path:"qa-perfil-gestor.png",fullPage:true});screenshots++;
    await page.goto(base+"/publicacoes.html",{waitUntil:"domcontentloaded"});
    await page.getByText("Comunicado demonstrativo sobre intercâmbio").waitFor({timeout:10000});
    await page.goto(base+"/conta.html",{waitUntil:"domcontentloaded"});
    await page.locator("#managerWorkspace").waitFor({state:"visible"});
    await page.locator('.demo-switcher [data-demo-role="aluno"]').click();
    await page.locator("#studentWorkspace").waitFor({state:"visible"});
    const updated=page.locator("#studentTickets .workflow-card").filter({hasText:"Dúvida sobre disciplinas em intercâmbio"});
    assert.match(await updated.innerText(),/Converse com a coordenação/);
    const candidateStudent=page.locator("#studentApplications .workflow-card").filter({hasText:"Universidade do Porto"});
    assert.match(await candidateStudent.innerText(),/Ajustes solicitados/);
    assert.match(await candidateStudent.innerText(),/Parecer acadêmico demonstrativo/);
    assert.match(await page.locator("#favoritesList").innerText(),/Salamanca/);
    assert.equal(await page.locator('[data-check="edital"]').isChecked(),true);
    assert.equal(await page.locator("#favoritesList a").first().getAttribute("href"),"./index.html#/destinos/salamanca");
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#studentWorkspace").waitFor({state:"visible"});
    assert.match(await page.locator("#studentTickets").innerText(),/Converse com a coordenação/);
    const href=await page.locator('.site-head a[href*="painel"]').first().getAttribute("href");
    assert.ok(href.includes("index.html#/painel"));
    await page.locator('.site-head a[href*="painel"]').first().click();
    await page.waitForURL(url=>url.hash==="#/painel"&&url.pathname.endsWith("/index.html"));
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
  });
  await scenario("nenhuma requisicao a Nhost ou Hasura",async()=>{
    assert.deepEqual(remoteBackendRequests,[]);
  });
  await scenario("sem excecoes JavaScript",async()=>{
    assert.deepEqual(browserErrors,[]);
  });
  await browser.close();
  console.log(JSON.stringify({testedAt:new Date().toISOString(),screenshots,failures},null,2));
  if(failures.length)process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});

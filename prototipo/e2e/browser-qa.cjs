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
  await scenario("area de cadastro e gestor demonstrativo",async()=>{
    await page.goto(base+"/conta.html",{waitUntil:"domcontentloaded"});
    await page.locator('[data-tab="register"]').click();
    await page.locator("#registerRole").selectOption("administrador");
    await page.locator("#registerName").fill("Gestor de Teste");
    await page.locator("#registerEmail").fill("gestor.qa@exemplo.test");
    await page.locator("#registerPassword").fill("SenhaDemoTeste#123");
    await page.locator("#registerConfirm").fill("SenhaDemoTeste#123");
    await page.locator('#registerForm button[type="submit"]').click();
    await page.locator("#authDashboard").waitFor({state:"visible",timeout:20000});
    const description=await page.locator("#accountDetails").innerText();
    assert.match(description,/Gestor demonstrativo/);
    assert.doesNotMatch(description,/Aluno/);
    assert.equal(await page.locator("#adminSection").isVisible(),true);
    await page.locator("#favoriteDestination").selectOption("salamanca");
    await page.locator("#addFavorite").click();
    await page.locator("#favoritesList a").waitFor({state:"visible",timeout:4000});
    assert.match(await page.locator("#favoritesList").innerText(),/Salamanca/);
    await page.locator('[data-check="edital"]').check();
    assert.equal(await page.locator('[data-check="edital"]').isChecked(),true);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#authDashboard").waitFor({state:"visible",timeout:10000});
    assert.match(await page.locator("#favoritesList").innerText(),/Salamanca/);
    assert.equal(await page.locator('[data-check="edital"]').isChecked(),true);
    const favoriteHref=await page.locator("#favoritesList a").first().getAttribute("href");
    assert.equal(favoriteHref,"./index.html#/destinos/salamanca");
    await page.screenshot({path:"qa-conta-gestor.png",fullPage:true});screenshots++;
    await page.locator("#logoutButton").click();
    await page.locator("#loginEmail").fill("gestor.qa@exemplo.test");
    await page.locator("#loginPassword").fill("SenhaDemoTeste#123");
    await page.locator('#loginForm button[type="submit"]').click();
    await page.locator("#authDashboard").waitFor({state:"visible",timeout:20000});
    assert.match(await page.locator("#accountDetails").innerText(),/Gestor demonstrativo/);
    const href=await page.locator('.site-head a[href*="painel"]').first().getAttribute("href");
    assert.ok(href.includes("index.html#/painel"));
    await page.locator('.site-head a[href*="painel"]').first().click();
    await page.waitForURL(/index\.html#\/painel/);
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
  await scenario("sem excecoes JavaScript",async()=>{
    assert.deepEqual(browserErrors,[]);
  });
  await browser.close();
  console.log(JSON.stringify({testedAt:new Date().toISOString(),screenshots,failures},null,2));
  if(failures.length)process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});

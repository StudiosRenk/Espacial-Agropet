import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { chromium } from "playwright";

const root = resolve("out");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  let file = resolve(root, "." + new URL(req.url, "http://localhost").pathname);
  let status = 200;
  try {
    if (file !== root && !file.startsWith(root + sep)) throw Error("outside");
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    await stat(file);
  } catch { file = resolve(root, "404.html"); status = 404; }
  try { res.writeHead(status, { "Content-Type": types[extname(file)] ?? "application/octet-stream" }); res.end(await readFile(file)); }
  catch { res.writeHead(500); res.end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await chromium.launch({ headless: true });
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + " " + r.url()); });
    await page.route("https://**/*", route => route.abort()); // Não envia mensagens nem acessa terceiros.
    assert.equal((await page.goto(base)).status(), 200);
    await page.locator("h1").waitFor();
    assert.equal(await page.locator('a[href^="https://wa.me/5511957192923"]').count() > 8, true);
    const internal = await page.locator('a[href^="#"], a[href^="/#"]').evaluateAll(as => as.map(a => a.hash));
    for (const hash of internal) assert.equal(await page.locator(hash).count(), 1, "Âncora ausente: " + hash);
    await page.evaluate(async () => {
      const imgs = [...document.images]; imgs.forEach(i => i.loading = "eager");
      await Promise.all(imgs.map(i => i.decode().catch(() => {})));
    });
    assert.deepEqual(await page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src)), []);
    const faq = page.locator("#perguntas button").nth(1);
    await faq.click();
    assert.equal(await faq.getAttribute("aria-expanded"), "true");
    await faq.click();
    assert.equal(await faq.getAttribute("aria-expanded"), "false");
    if (viewport.width < 1280) {
      const menu = page.getByRole("button", { name: "Abrir menu" });
      await menu.click();
      assert.equal(await page.locator("#menu-mobile").getAttribute("aria-hidden"), "false");
      await page.locator('#menu-mobile a[href="/#contato"]').click();
      assert.equal(await page.locator("#menu-mobile").getAttribute("aria-hidden"), "true");
      assert.equal(new URL(page.url()).hash, "#contato");
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), true, "Overflow horizontal");
    assert.deepEqual(errors, []);
    await page.close();
    console.log("PASS viewport " + viewport.width);
  }
  for (const path of ["/robots.txt", "/sitemap.xml", "/manifest.webmanifest"]) assert.equal((await fetch(base + path)).status, 200, path);
  const sitemap = await (await fetch(base + "/sitemap.xml")).text();
  assert.ok(sitemap.includes("https://espacialagropet.com.br"));
  assert.equal((await fetch(base + "/nao-existe")).status, 404);
  console.log("PASS metadata and 404");
} finally {
  await browser?.close();
  server.close();
}

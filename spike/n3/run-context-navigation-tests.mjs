import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const htmlPath = resolve(process.argv[2] ?? "spike/n3/knowledge-map-android.html");
const executablePath = process.env.AIO_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({
  headless: true,
  ...(executablePath ? { executablePath } : {})
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const results = [];
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, status: "PASS" });
  } catch (error) {
    results.push({ name, status: "FAIL", error: String(error.message ?? error) });
  }
}
async function relation(label) {
  // Restrict navigation to actual relation controls; SVG nodes may also expose role="button".
  const button = page.locator(".relation-link").filter({ hasText: new RegExp(label) }).first();
  await button.waitFor({ state: "visible" });
  await button.click();
}

try {
  await page.goto(pathToFileURL(htmlPath).href);
  await page.getByRole("heading", { name: "AIO Digital Office" }).waitFor();

  await check("NAV-DYN-001: abrir relação para capacidade transversal", async () => {
    await relation("contém capacidade transversal");
    if (!(await page.locator("#detailTitle").textContent()).includes("Inteligência Visual e Navegação")) throw new Error("Destino incorreto");
    if (await page.locator("#context").inputValue() !== "global") throw new Error("Contexto deveria permanecer Global");
  });

  await check("NAV-DYN-002: transição Global → Projeto", async () => {
    await relation("instanciada nesta frente");
    if (!(await page.locator("#detailTitle").textContent()).includes("Visual Atlas")) throw new Error("Destino do projeto incorreto");
    if (await page.locator("#context").inputValue() !== "project") throw new Error("Contexto Projeto não aplicado");
  });

  await check("NAV-DYN-003: filtros incompatíveis são limpos", async () => {
    await page.locator("#typeFilter").selectOption("project");
    await page.locator("#search").fill("Visual Atlas");
    await relation("documentado por");
    if (await page.locator("#typeFilter").inputValue() !== "all") throw new Error("Filtro de tipo não foi limpo");
    if (await page.locator("#search").inputValue() !== "") throw new Error("Busca não foi limpa");
    if (await page.locator("#context").inputValue() !== "project") throw new Error("Contexto de projeto deveria ser preservado");
  });

  await check("NAV-DYN-004: navegação contextual entra no histórico", async () => {
    await page.locator("#historyBack").click();
    if (!(await page.locator("#detailTitle").textContent()).includes("Visual Atlas")) throw new Error("Voltar não restaurou o projeto");
    await page.locator("#historyForward").click();
    if (!(await page.locator("#detailTitle").textContent()).includes("Fonte canônica")) throw new Error("Avançar não restaurou a fonte");
  });

  await check("NAV-DYN-005: contexto Módulo e retorno ao Global", async () => {
    await page.locator("#context").selectOption("module");
    await page.locator("#moduleSelect").selectOption("M01");
    if (!(await page.locator("#detailTitle").textContent()).includes("M01")) throw new Error("M01 não foi selecionado");
    await relation("AIO Digital Office");
    if (await page.locator("#context").inputValue() !== "global") throw new Error("Retorno ao Global não ocorreu");
    if (!(await page.locator("#detailTitle").textContent()).includes("AIO Digital Office")) throw new Error("Entidade global incorreta");
  });

  await check("NAV-DYN-006: estados Confirmada e Inferida são apresentados honestamente", async () => {
    await page.locator("#context").selectOption("project");
    const statuses = await page.locator(".relation-status").allTextContents();
    if (!statuses.length || statuses.some(s => s.trim() !== "Confirmada")) throw new Error("Estados atuais inesperados");
    if (await page.getByText("Inferida", { exact: true }).count()) throw new Error("Fixture atual não deveria afirmar relação inferida");
  });

  await check("NAV-DYN-007: teclado e foco nas relações", async () => {
    await page.locator("#context").selectOption("global");
    const link = page.locator(".relation-link").first();
    await link.focus();
    if (await link.evaluate(el => el !== document.activeElement)) throw new Error("Foco não chegou ao botão");
    await link.press("Enter");
    if (!(await page.locator("#detailTitle").textContent()).trim()) throw new Error("Ativação por teclado não atualizou detalhes");
  });

  await check("NAV-DYN-008: viewport móvel sem overflow horizontal global", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    const metrics = await page.evaluate(() => ({
      body: document.body.scrollWidth,
      viewport: document.documentElement.clientWidth,
      graph: document.querySelector(".graph-wrap").scrollWidth,
      graphClient: document.querySelector(".graph-wrap").clientWidth
    }));
    if (metrics.body > metrics.viewport) throw new Error("Overflow horizontal global: " + JSON.stringify(metrics));
    if (metrics.graph <= metrics.graphClient) throw new Error("Mapa não oferece rolagem interna horizontal: " + JSON.stringify(metrics));
  });
} finally {
  await browser.close();
}

for (const result of results) {
  console.log(`${result.status} — ${result.name}${result.error ? `: ${result.error}` : ""}`);
}
const failed = results.filter(r => r.status === "FAIL").length;
console.log(`RESULTADO: ${results.length - failed} PASS / ${failed} FAIL`);
if (failed || results.length !== 8) process.exitCode = 1;

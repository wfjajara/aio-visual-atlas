#!/usr/bin/env python3
"""Dynamic browser checks for the Visual Atlas contextual-navigation prototype.

Requirements: Python 3.10+, Playwright for Python, and a locally installed
Chromium browser (or Playwright-managed Chromium). No network access is needed.
Usage:
  python spike/n3/run-context-navigation-tests.py [path/to/knowledge-map-android.html]
Optional:
  CHROMIUM_PATH=/usr/bin/chromium
"""
from __future__ import annotations

import asyncio
import os
import re
import sys
from pathlib import Path

from playwright.async_api import async_playwright


async def main() -> int:
    html_path = Path(sys.argv[1] if len(sys.argv) > 1 else "spike/n3/knowledge-map-android.html")
    if not html_path.is_file():
        print(f"BLOCKED — HTML não encontrado: {html_path}", file=sys.stderr)
        return 2

    html = html_path.read_text(encoding="utf-8")
    results: list[tuple[str, str, str]] = []
    page_errors: list[str] = []
    network_requests: list[str] = []

    async with async_playwright() as p:
        launch_args = {"headless": True}
        chromium_path = os.environ.get("CHROMIUM_PATH")
        if chromium_path:
            launch_args["executable_path"] = chromium_path
        browser = await p.chromium.launch(**launch_args)
        page = await browser.new_page(viewport={"width": 1440, "height": 1000})
        page.set_default_timeout(5000)
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.on("request", lambda request: network_requests.append(request.url))
        # set_content avoids file:// restrictions in managed/isolated runners.
        await page.set_content(html, wait_until="domcontentloaded")

        async def check(name, action):
            try:
                await action()
                results.append((name, "PASS", ""))
            except Exception as error:
                results.append((name, "FAIL", str(error)))

        async def relation(text: str):
            await page.locator(".relation-link").filter(has_text=text).first.click()

        async def t1():
            await relation("contém capacidade transversal")
            assert "Inteligência Visual e Navegação" in await page.locator("#detailTitle").inner_text()
            assert await page.locator("#context").input_value() == "global"

        async def t2():
            await relation("instanciada nesta frente")
            assert "Visual Atlas" in await page.locator("#detailTitle").inner_text()
            assert await page.locator("#context").input_value() == "project"

        async def t3():
            await page.locator("#typeFilter").select_option("project")
            await page.locator("#search").fill("Visual Atlas")
            await relation("documentado por")
            assert await page.locator("#typeFilter").input_value() == "all"
            assert await page.locator("#search").input_value() == ""
            assert await page.locator("#context").input_value() == "project"

        async def t4():
            await page.locator("#historyBack").click()
            assert "Visual Atlas" in await page.locator("#detailTitle").inner_text()
            await page.locator("#historyForward").click()
            assert "Fonte canônica" in await page.locator("#detailTitle").inner_text()

        async def t5():
            await page.locator("#context").select_option("module")
            await page.locator("#moduleSelect").select_option("M01")
            assert "M01" in await page.locator("#detailTitle").inner_text()
            await relation("AIO Digital Office")
            assert await page.locator("#context").input_value() == "global"
            assert "AIO Digital Office" in await page.locator("#detailTitle").inner_text()

        async def t6():
            await page.locator("#context").select_option("project")
            labels = [label.strip() for label in await page.locator(".relation-status").all_inner_texts()]
            assert labels and all(label == "Confirmada" for label in labels), labels
            assert await page.get_by_text("Inferida", exact=True).count() == 0

        async def t7():
            await page.locator("#context").select_option("global")
            link = page.locator(".relation-link").first
            await link.focus()
            assert await link.evaluate("(element) => element === document.activeElement")
            await link.press("Enter")
            assert (await page.locator("#detailTitle").inner_text()).strip()

        async def t8():
            await page.set_viewport_size({"width": 390, "height": 844})
            metrics = await page.evaluate("""() => ({
                body: document.body.scrollWidth,
                viewport: document.documentElement.clientWidth,
                graph: document.querySelector('.graph-wrap').scrollWidth,
                graphClient: document.querySelector('.graph-wrap').clientWidth
            })""")
            assert metrics["body"] <= metrics["viewport"], metrics
            assert metrics["graph"] > metrics["graphClient"], metrics

        async def t9():
            node = page.locator(".node").filter(has_text="AIO Digital Office").first
            await node.focus()
            await node.press("Space")
            assert await page.locator("#detailTitle").inner_text() == "AIO Digital Office"

        async def t10():
            await page.locator("#clearSelection").click()
            assert await page.locator("#detailTitle").inner_text() == "Nenhuma entidade selecionada"
            assert await page.locator('.node[aria-pressed="true"]').count() == 0

        async def t11():
            await page.locator("#context").select_option("project")
            await page.locator("#backGlobal").click()
            assert await page.locator("#context").input_value() == "global"
            assert await page.locator("#detailTitle").inner_text() == "AIO Digital Office"

        async def t12():
            await page.locator("#context").select_option("project")
            await page.locator("#typeFilter").select_option("project")
            await page.locator("#search").fill("Visual")
            await page.locator("#reset").click()
            assert await page.locator("#context").input_value() == "global"
            assert await page.locator("#typeFilter").input_value() == "all"
            assert await page.locator("#search").input_value() == ""

        async def t13():
            for width in (320, 360, 390, 600, 768, 1024, 1440):
                await page.set_viewport_size({"width": width, "height": 900})
                metrics = await page.evaluate("""() => ({
                    body: document.body.scrollWidth,
                    viewport: document.documentElement.clientWidth
                })""")
                assert metrics["body"] <= metrics["viewport"], (width, metrics)

        async def t14():
            # The prototype is explicitly local/offline; it must not request external resources.
            assert not network_requests, network_requests

        async def t15():
            await page.locator("#context").select_option("global")
            relation_button = page.locator(".relation-link").first
            accessible_name = await relation_button.get_attribute("aria-label")
            assert "vínculo" in accessible_name and "classificação confirmada" in accessible_name, accessible_name
            assert "confirmed" not in accessible_name, accessible_name

        async def t16():
            await relation("contém capacidade transversal")
            assert "Inteligência Visual e Navegação" in await page.locator("#detailTitle").inner_text()
            await page.locator("#clearSelection").click()
            assert await page.locator("#detailTitle").inner_text() == "Nenhuma entidade selecionada"
            await page.locator("#historyBack").click()
            assert "Inteligência Visual e Navegação" in await page.locator("#detailTitle").inner_text()
            await page.locator("#historyForward").click()
            assert await page.locator("#detailTitle").inner_text() == "Nenhuma entidade selecionada"

        async def t17():
            await page.locator(".node").filter(has_text="AIO Digital Office").first.click()
            assert await page.locator("#detailTitle").inner_text() == "AIO Digital Office"

        async def t18():
            audit_page = await browser.new_page(viewport={"width": 390, "height": 844})
            audit_page.on("pageerror", lambda error: page_errors.append(str(error)))
            audit_page.on("request", lambda request: network_requests.append(request.url))
            await audit_page.set_content(html, wait_until="domcontentloaded")
            await audit_page.keyboard.press("Tab")
            focus = await audit_page.evaluate("""() => ({
                isSkipLink: document.activeElement.classList.contains("skip-link"),
                outline: getComputedStyle(document.activeElement).outlineStyle,
                width: getComputedStyle(document.activeElement).outlineWidth
            })""")
            assert focus["isSkipLink"] and focus["outline"] == "solid" and focus["width"] == "2px", focus
            await audit_page.locator(".relation-link").first.focus()
            relation_focus = await audit_page.evaluate("""() => ({
                outline: getComputedStyle(document.activeElement).outlineStyle,
                width: getComputedStyle(document.activeElement).outlineWidth
            })""")
            assert relation_focus == {"outline": "solid", "width": "2px"}, relation_focus
            snapshot = await audit_page.locator("body").aria_snapshot()
            for marker in ['combobox "Contexto"', 'combobox "Tipo"', 'searchbox "Buscar"', 'navigation "Histórico de navegação"', 'button "AIO Digital Office — abrir detalhes"']:
                assert marker in snapshot, marker
            await audit_page.close()

        async def t19():
            controls = await page.locator("button:visible, select:visible, input:visible, a:visible, .node").evaluate_all("""els => els.map(e => {
                const r = e.getBoundingClientRect();
                return {tag:e.tagName, id:e.id || e.getAttribute('aria-label') || '', width:r.width, height:r.height};
            })""")
            small = [c for c in controls if c["width"] < 44 or c["height"] < 44]
            assert not small, small

        async def t20():
            split_path = html_path.with_name("knowledge-map.html")
            css_path = html_path.with_name("knowledge-map.css")
            js_path = html_path.with_name("knowledge-map.js")
            assert split_path.is_file() and css_path.is_file() and js_path.is_file()
            split_html = split_path.read_text(encoding="utf-8")
            css = css_path.read_text(encoding="utf-8")
            js = js_path.read_text(encoding="utf-8")
            assert '<nav class="history-controls" aria-label="Histórico de navegação">' in split_html
            split_html = split_html.replace('<link rel="stylesheet" href="./knowledge-map.css">', "<style>" + css + "</style>")
            split_html = split_html.replace('<script src="./knowledge-map.js" defer></script>', "")
            split_html = split_html.replace("</body>", "<script>" + js + "</script></body>")
            split_page = await browser.new_page(viewport={"width": 1280, "height": 900})
            split_page.on("pageerror", lambda error: page_errors.append(str(error)))
            split_page.on("request", lambda request: network_requests.append(request.url))
            await split_page.set_content(split_html, wait_until="domcontentloaded")
            assert await split_page.locator(".node").count() == 6
            assert 'navigation "Histórico de navegação"' in await split_page.locator("body").aria_snapshot()
            await split_page.locator(".relation-link").filter(has_text="contém capacidade transversal").first.click()
            assert await split_page.locator("#detailTitle").inner_text() == "Inteligência Visual e Navegação"
            await split_page.close()

        async def t21():
            forced_page = await browser.new_page(viewport={"width": 1280, "height": 900})
            forced_page.on("pageerror", lambda error: page_errors.append(str(error)))
            forced_page.on("request", lambda request: network_requests.append(request.url))
            await forced_page.set_content(html, wait_until="domcontentloaded")
            await forced_page.emulate_media(forced_colors="active")
            state = await forced_page.evaluate("""() => ({
                active: matchMedia("(forced-colors: active)").matches,
                bodyBackground: getComputedStyle(document.body).backgroundColor,
                bodyColor: getComputedStyle(document.body).color,
                nodeFill: getComputedStyle(document.querySelector(".node rect")).fill,
                nodeStroke: getComputedStyle(document.querySelector(".node rect")).stroke,
                relationBorder: getComputedStyle(document.querySelector(".relation-link")).borderTopColor
            })""")
            assert state["active"], state
            assert state["bodyBackground"] != "rgba(0, 0, 0, 0)", state
            assert state["nodeFill"] != "none" and state["nodeStroke"] != "none", state
            assert state["relationBorder"], state
            await forced_page.close()

        async def t22():
            contrast_page = await browser.new_page(viewport={"width": 1280, "height": 900})
            contrast_page.on("pageerror", lambda error: page_errors.append(str(error)))
            contrast_page.on("request", lambda request: network_requests.append(request.url))
            await contrast_page.set_content(html, wait_until="domcontentloaded")
            await contrast_page.emulate_media(contrast="more")
            state = await contrast_page.evaluate("""() => ({
                active: matchMedia("(prefers-contrast: more)").matches,
                relationBorderWidth: getComputedStyle(document.querySelector(".relation-link")).borderTopWidth,
                nodeStrokeWidth: Number.parseFloat(getComputedStyle(document.querySelector(".node rect")).strokeWidth)
            })""")
            assert state["active"], state
            assert state["relationBorderWidth"] == "2px", state
            assert float(state["nodeStrokeWidth"]) >= 2.5, state
            await contrast_page.close()

        async def t23():
            mobile_sizes = []
            for width in (320, 360, 390, 600):
                await page.set_viewport_size({"width": width, "height": 844})
                controls = await page.locator("button:visible, select:visible, input:visible, a:visible, .node").evaluate_all("""els => els.map(e => {
                    const r = e.getBoundingClientRect();
                    return {tag:e.tagName, id:e.id || e.getAttribute('aria-label') || '', width:r.width, height:r.height};
                })""")
                small = [c for c in controls if c["width"] < 44 or c["height"] < 44]
                if small:
                    mobile_sizes.append({"viewport": width, "small": small})
            await page.set_viewport_size({"width": 1440, "height": 1000})
            assert not mobile_sizes, mobile_sizes

        tests = [
            ("NAV-DYN-001: abrir relação transversal", t1),
            ("NAV-DYN-002: transição Global-Projeto", t2),
            ("NAV-DYN-003: limpeza de filtros", t3),
            ("NAV-DYN-004: histórico voltar-avançar", t4),
            ("NAV-DYN-005: contexto Módulo e retorno Global", t5),
            ("NAV-DYN-006: estados coerentes com fixture", t6),
            ("NAV-DYN-007: foco e teclado", t7),
            ("NAV-DYN-008: responsividade móvel", t8),
            ("NAV-EXT-001: ativação de nó pela barra de espaço", t9),
            ("NAV-EXT-002: limpar seleção e aria-pressed", t10),
            ("NAV-EXT-003: botão Voltar ao Global", t11),
            ("NAV-EXT-004: redefinir filtros e contexto", t12),
            ("NAV-EXT-005: sete larguras sem overflow global", t13),
            ("NAV-EXT-006: nenhuma requisição externa", t14),
            ("NAV-A11Y-001: rótulo acessível em português com vínculo e classificação", t15),
            ("NAV-HIST-001: histórico preserva seleção limpa", t16),
            ("NAV-HIST-002: seleção pode ser retomada após limpar", t17),
            ("NAV-A11Y-002: árvore acessível e foco visível", t18),
            ("NAV-A11Y-003: alvos interativos com pelo menos 44 px", t19),
            ("NAV-BUILD-001: montagem e navegação da versão HTML/CSS/JS separada", t20),
            ("NAV-ACCESS-001: protótipo completo em forced-colors", t21),
            ("NAV-ACCESS-002: protótipo completo em prefers-contrast more", t22),
            ("NAV-ACCESS-003: alvos interativos mínimos em viewports móveis, incluindo links", t23),
        ]
        for name, action in tests:
            await check(name, action)
        await browser.close()

    for name, status, detail in results:
        print(f"{status} — {name}" + (f" — {detail}" if detail else ""))
    for error in page_errors:
        print(f"PAGE ERROR — {error}", file=sys.stderr)

    passed = sum(status == "PASS" for _, status, _ in results)
    failed = len(results) - passed
    print(f"REQUISIÇÕES EXTERNAS: {len(network_requests)}")
    for url in network_requests:
        print(f"NETWORK REQUEST — {url}", file=sys.stderr)
    print(f"RESULTADO: {passed} PASS / {failed} FAIL / {len(page_errors)} ERROS DE PÁGINA")
    return 0 if failed == 0 and not page_errors else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))

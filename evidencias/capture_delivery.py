"""Captura evidencias públicas y autenticadas sin guardar credenciales."""

import os
import re
import shutil
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "evidencias" / "entrega"
OUTPUT.mkdir(parents=True, exist_ok=True)

BROWSER_CANDIDATES = [
    os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE"),
    shutil.which("chromium"),
    shutil.which("chromium-browser"),
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "/usr/bin/chromium",
]
BROWSER = next(
    (candidate for candidate in BROWSER_CANDIDATES if candidate and Path(candidate).is_file()),
    None,
)
if not BROWSER:
    raise SystemExit("No se encontró Chromium, Chrome o Edge.")

username = os.environ["CATALOGO_USERNAME"]
password = os.environ["CATALOGO_PASSWORD"]
resolve_ip = os.environ["CATALOGO_RESOLVE_IP"]


def capture(page, name):
    page.screenshot(path=str(OUTPUT / name), full_page=True)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=BROWSER,
        args=[
            "--no-sandbox",
            f"--host-resolver-rules=MAP catalogo.datalynk.cl {resolve_ip}",
        ],
    )
    context = browser.new_context(viewport={"width": 1440, "height": 1000})
    page = context.new_page()

    page.goto("https://github.com/LayKr/catalogo-audiovisual", wait_until="networkidle")
    expect(
        page.get_by_role("link", name="catalogo-audiovisual", exact=True).first
    ).to_be_visible()
    capture(page, "08_repositorio_github.png")

    page.goto(
        "https://github.com/LayKr/catalogo-audiovisual/commit/"
        "8e7871d60238e09977f61f5adf23791b5729dad6",
        wait_until="networkidle",
    )
    expect(page).to_have_title(re.compile(r"8e7871d.*GitHub", re.IGNORECASE))
    capture(page, "09_primer_commit.png")

    page.goto("https://laykr.github.io/catalogo-audiovisual/", wait_until="networkidle")
    expect(page.get_by_role("heading", name="Catálogo audiovisual")).to_be_visible()
    capture(page, "10_demo_publica.png")

    page.goto("https://catalogo.datalynk.cl/healthz/", wait_until="networkidle")
    expect(page.get_by_text(re.compile(r'"status"\s*:\s*"ok"'))).to_be_visible()
    capture(page, "11_healthz_cloud.png")

    page.goto("https://catalogo.datalynk.cl/login/", wait_until="networkidle")
    expect(page.get_by_role("heading", name="Iniciar sesión")).to_be_visible()
    capture(page, "12_login_cloud.png")
    page.locator('input[name="username"]').fill(username)
    page.locator('input[name="password"]').fill(password)
    page.get_by_role("button", name="Ingresar").click()
    expect(page.get_by_role("heading", name="Películas")).to_be_visible()
    expect(page.get_by_text("Viaje Estelar")).to_be_visible()
    capture(page, "13_catalogo_cloud.png")

    context.close()
    browser.close()

print("CAPTURAS_OK: GitHub, primer commit, Pages, healthz, login y catálogo cloud")

import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

p=Path(__file__).resolve().parents[1]; e=p/'evidencias'
browser_candidates = [
 os.getenv('PLAYWRIGHT_CHROMIUM_EXECUTABLE'),
 shutil.which('chromium'), shutil.which('chromium-browser'),
 r'C:\Program Files\Google\Chrome\Application\chrome.exe',
 r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
 '/usr/bin/chromium',
]
browser_path = next((x for x in browser_candidates if x and Path(x).is_file()), None)
if not browser_path:
 raise SystemExit('No se encontró Chromium, Chrome o Edge. Define PLAYWRIGHT_CHROMIUM_EXECUTABLE.')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=browser_path,args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2); errors=[];page.on('pageerror',lambda x:errors.append(str(x)));page.goto((p/'docs/index.html').as_uri());
 def cap(name): page.screenshot(path=str(e/(name+'.png')),full_page=True)
 def click(name): page.get_by_role('button',name=name,exact=True).click()
 expect(page.get_by_role('heading',name='Iniciar sesión')).to_be_visible();cap('01_login');page.get_by_role('button',name='Ingresar al catálogo').click();expect(page.get_by_text('Viaje Estelar')).to_be_visible();cap('02_catalogo');page.get_by_label('Buscar película').fill('Horizonte');expect(page.get_by_text('Viaje Estelar')).to_have_count(0);expect(page.get_by_text('Horizonte Azul')).to_be_visible();page.get_by_label('Buscar película').fill('');page.get_by_label('Categoría').select_option('Drama');expect(page.get_by_text('Viaje Estelar')).to_have_count(0);page.get_by_label('Categoría').select_option('Todas');page.get_by_role('button',name='Ver ficha de Viaje Estelar').click();expect(page.get_by_role('heading',name='Sinopsis')).to_be_visible();cap('03_detalle');click('Editar película');expect(page.get_by_label('Nombre')).to_have_value('Viaje Estelar');cap('04_formulario');click('Guardar cambios');expect(page.get_by_text('Cambios simulados: el prototipo no modifica datos reales.')).to_be_visible();page.get_by_role('button',name='Ver ficha de Viaje Estelar').click();click('Eliminar');cap('05_confirmacion');click('Cancelar');expect(page.get_by_role('heading',name='Viaje Estelar')).to_be_visible();page.get_by_role('button',name='Categorías').click();expect(page.get_by_role('heading',name='Categorías')).to_be_visible();cap('06_categorias');click('＋ Nueva categoría');expect(page.get_by_label('Edad mínima')).to_be_visible();click('Crear ficha');page.get_by_role('button',name='Cuenta').click();cap('07_cuenta');click('Cerrar sesión');expect(page.get_by_role('heading',name='Iniciar sesión')).to_be_visible();assert not errors,errors; b.close()
print('APROBADO: ingreso simulado, catálogo, búsqueda, filtro, detalle, edición simulada, confirmación/cancelación, categorías, creación simulada, cuenta y cierre de sesión. Sin errores JavaScript.')

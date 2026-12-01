import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const captureDir = process.env.CAPTURE_DIR;
const launchOptions = { headless: true };
if (process.env.PW_CHANNEL) launchOptions.channel = process.env.PW_CHANNEL;

const browser = await chromium.launch(launchOptions);
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
const results = [];

async function check(name, test) {
  try {
    await test();
    results.push({ name, ok: true });
    console.log(`OK  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
    console.error(`FAIL ${name}: ${error.message}`);
    throw error;
  }
}

async function capture(filename) {
  if (!captureDir) return;
  await mkdir(captureDir, { recursive: true });
  await page.screenshot({ path: path.join(captureDir, filename), fullPage: true });
}

try {
  await check('Portada y enlaces públicos', async () => {
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: /Tres formas de explorarlo/i }).waitFor();
    const webHref = await page.getByRole('link', { name: /Abrir demostración web/i }).getAttribute('href');
    const mobileHref = await page.getByRole('link', { name: /Ver prototipo móvil/i }).getAttribute('href');
    if (webHref !== 'demo-web/' || mobileHref !== 'prototipo-movil/') throw new Error('Enlaces principales incorrectos.');
    await capture('01_portada_proyecto.png');
  });

  await check('Galería pública de mockups', async () => {
    await page.goto(`${baseUrl}/mockups/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Mockups del prototipo móvil' }).waitFor();
    const images = await page.locator('.gallery img').count();
    if (images !== 6) throw new Error(`Se esperaban 6 mockups y se encontraron ${images}.`);
  });

  await check('Login simulado y catálogo', async () => {
    await page.goto(`${baseUrl}/demo-web/`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Ingresar al catálogo' }).click();
    await page.getByRole('heading', { name: /Historias para volver a mirar/i }).waitFor();
    await capture('02_demo_web_catalogo.png');
  });

  await check('Paginación, búsqueda y filtros', async () => {
    await page.getByRole('button', { name: /Siguiente/i }).click();
    await page.getByText('Página 2').waitFor();
    await page.getByLabel('Buscar película').fill('Órbita Cero');
    await page.getByRole('heading', { name: 'Órbita Cero' }).waitFor();
    await page.getByLabel('Buscar película').fill('');
    await page.getByLabel('Categoría').selectOption({ label: 'Romance' });
    await page.getByRole('heading', { name: 'Cartas de Invierno' }).waitFor();
    await page.getByLabel('Categoría').selectOption('');
  });

  await check('Crear, consultar y editar película', async () => {
    await page.getByRole('button', { name: /Nueva película/i }).click();
    await page.getByLabel('Nombre').fill('Archivo de Prueba');
    await page.getByLabel('Categoría').selectOption({ label: 'Aventura' });
    await page.getByLabel('Fecha de estreno').fill('2026-12-01');
    await page.getByLabel('Sinopsis').fill('Película ficticia creada durante la prueba automatizada.');
    await page.getByRole('button', { name: 'Crear película' }).click();
    const card = page.locator('.movie-card', { hasText: 'Archivo de Prueba' });
    await card.waitFor();
    await card.getByRole('button', { name: /Ver ficha/i }).click();
    await page.getByRole('heading', { name: 'Archivo de Prueba' }).waitFor();
    await page.getByRole('button', { name: 'Editar película' }).click();
    await page.getByLabel('Nombre').fill('Archivo Editado');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await page.getByRole('heading', { name: 'Archivo Editado' }).waitFor();
    await capture('03_demo_web_crud.png');
  });

  await check('Eliminar película', async () => {
    const card = page.locator('.movie-card', { hasText: 'Archivo Editado' });
    await card.getByRole('button', { name: 'Eliminar Archivo Editado' }).click();
    const dialog = page.getByRole('dialog', { name: 'Confirmar eliminación' });
    await dialog.getByRole('button', { name: 'Eliminar' }).click();
    await page.getByText('Película eliminada del almacenamiento local.').waitFor();
    if (await page.getByRole('heading', { name: 'Archivo Editado' }).count()) throw new Error('La película aún aparece.');
  });

  await check('Crear, editar y eliminar categoría', async () => {
    await page.getByRole('button', { name: 'Categorías' }).click();
    await page.getByRole('button', { name: /Nueva categoría/i }).click();
    await page.getByLabel('Nombre').fill('Documental');
    await page.getByLabel('Edad mínima').fill('7');
    await page.getByRole('button', { name: 'Crear categoría' }).click();
    await page.getByRole('heading', { name: 'Documental' }).waitFor();
    await page.getByRole('button', { name: 'Editar categoría Documental' }).click();
    await page.getByLabel('Nombre').fill('Documental creativo');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await page.getByRole('heading', { name: 'Documental creativo' }).waitFor();
    await page.getByRole('button', { name: 'Eliminar categoría Documental creativo' }).click();
    await page.getByRole('dialog', { name: 'Confirmar eliminación' }).getByRole('button', { name: 'Eliminar' }).click();
    await page.getByText('Categoría eliminada del almacenamiento local.').waitFor();
    await capture('04_demo_web_categorias.png');
  });

  await check('Persistencia local', async () => {
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Categorías' }).click();
    await page.getByRole('heading', { name: 'Categorías' }).waitFor();
    if (await page.getByRole('heading', { name: 'Documental creativo' }).count()) throw new Error('La eliminación no persistió.');
  });

  await check('Demo web responsive', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Películas' }).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (overflow) throw new Error('La demo web genera desplazamiento horizontal en 390 px.');
    await page.getByRole('button', { name: /Nueva película/i }).waitFor();
    await capture('05_demo_web_responsive.png');
  });

  await check('Prototipo móvil conservado', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/prototipo-movil/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: /Tu cine/i }).waitFor();
    await page.getByRole('button', { name: /Ingresar al catálogo/i }).click();
    await page.getByRole('heading', { name: 'Explora tu catálogo' }).waitFor();
    await capture('06_prototipo_movil.png');
  });
} finally {
  await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificaciones aprobadas.`);
if (failed.length) process.exitCode = 1;

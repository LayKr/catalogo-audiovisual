# Ciné Archivo | APTC106 – Semana 9

Modernización académica del ejemplo `simple-crud-django-master` (ZIP APTC106_s6_crud2.zip, Django 1.11.6) y del Catálogo audiovisual CRUD documentado en la Sumativa 2. Se conservan BaseName, Categories, Movies, sus campos y la relación película/categoría; se reorganizan los módulos en `catalogo` y `peliculas`. No se recibió la propuesta de semana 8; las mejoras se derivan de las conclusiones de semana 6 y deben contrastarse con ella antes de entregar.

## Qué incluye
- Django 5.2, SQLite, autenticación, CRUD de películas y categorías, búsqueda, filtrado, paginación, permisos de escritura y carga de imágenes.
- Prototipo móvil navegable sin persistencia (`docs/index.html`), con datos de ejemplo ficticios. El acceso, guardado y borrado son simulaciones. El APK envuelve esas vistas locales en un WebView Android sin conexión al backend.
- Docker, GitHub Actions para pruebas Django y compilación de APK. El backend está desplegado por HTTPS; la navegación móvil, el contenedor de producción y el APK fueron validados.

## Entregables publicados
- Aplicación: https://catalogo.datalynk.cl/
- Demo móvil: https://laykr.github.io/catalogo-audiovisual/
- Mockups editables en Figma: https://www.figma.com/design/m6XeE7VeQJa9og5jpS8Kcm
- Repositorio: https://github.com/LayKr/catalogo-audiovisual

## 1. Ejecutar la aplicación web local
```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py test
python manage.py runserver
```
Entrar a http://127.0.0.1:8000/ con la cuenta creada. Añadir categorías y películas desde las pantallas o ejecutar `python manage.py seed_demo` para cargar tres registros ficticios. Para lectores, crear usuarios sin permisos de escritura en `/admin/`; para editores, asignar permisos `add`, `change`, `delete` de Movies y Categories en un grupo Django. No publicar contraseñas ni bases de datos. La eliminación de categorías vinculadas se rechaza (PROTECT). La paginación es de seis registros.

## 2. Publicación GitHub y demo
Crear un repositorio **público y vacío** llamado `catalogo-audiovisual` en GitHub (sin README inicial). Desde la carpeta extraída:
```bash
git init -b main
git add .
git commit -m "feat: propuesta semana 9 y prototipo movil"
git remote add origin https://github.com/TU_USUARIO/catalogo-audiovisual.git
git push -u origin main
```
Si se usa el historial local descargado por separado (`historial.bundle`), clonar el bundle en una carpeta nueva, eliminar el remote origin local y añadir la URL pública antes del push. No volver a inicializar si ya clonaste el bundle. GitHub solicitará autenticación mediante su mecanismo habitual; no compartir tokens.

En Settings > Pages > Deploy from a branch > main > /docs > Save, publicar el prototipo. Copiar la URL que GitHub muestre. En Actions, revisar **Pruebas Django** y **Compilar APK de prototipo**. Descargar el artefacto `catalogo-apk`, extraer el APK e instalarlo en Android de prueba (permitir instalación desde esa fuente solo temporalmente). El APK debug es para demostración académica, no para producción. La versión HTML se puede abrir directamente en el navegador sin servidor. La selección de archivo en el formulario móvil es visual; el WebView no implementa un selector nativo.

## 3. Despliegue cloud del backend (VPS Docker)
GitHub Pages solo aloja contenido estático; para el backend se requiere ejecutar Django en un servicio de cómputo. En un VPS con Docker Compose y proxy HTTPS existente:
1. Clonar el repo en una carpeta dedicada, elegir un subdominio y configurar su DNS.
2. `cp .env.example .env` y sustituir todos los valores; generar la clave con `python -c "import secrets; print(secrets.token_urlsafe(64))"`. No subir `.env`.
3. `docker compose up -d --build` y `docker compose exec catalogo python manage.py createsuperuser`.
4. Configurar el proxy HTTPS del subdominio apuntando a `127.0.0.1:8085` (comprobar puerto libre y ajustar CATALOGO_PORT en .env y el proxy si está ocupado). En Nginx, en el bloque TLS del sitio: `location / { proxy_pass http://127.0.0.1:8085; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; client_max_body_size 6m; }`. El proxy debe sobrescribir el encabezado X-Forwarded-Proto; redirigir HTTP a HTTPS. Validar `nginx -t` antes de recargar. No exponer Gunicorn directamente.
5. Verificar login, alta, consulta, modificación, borrado y persistencia tras reinicio. Comprobar `docker compose logs` y `docker compose exec catalogo python manage.py check --deploy`. El volumen `/data` guarda SQLite y archivos; respaldarlo. La demo móvil está disponible en `/demo/` sin credenciales y `/healthz/` devuelve un estado mínimo de la base de datos. Para producción multiusuario, evaluar PostgreSQL, almacenamiento externo de medios, HSTS y estrategia de recuperación.
6. Capturar pantalla del repositorio público, commit, resultados CI, ejecución cloud y APK instalado. Incorporar URLs y resultados reales al informe; no marcar como aprobadas las verificaciones pendientes.

## 4. Propuesta de integración móvil/web
En una etapa posterior, una API REST sobre Django expondrá `/api/v1/movies/`, `/api/v1/movies/{id}/` y `/api/v1/categories/`. GET para consultar; POST, PATCH y DELETE solo para usuarios autorizados. Autenticación con tokens de corta duración sobre HTTPS, validación de campos en servidor y códigos 401/403/404/400. La web usa las vistas MVT y el móvil consumiría JSON; ambos compartirían los modelos, permisos y persistencia. No existe API funcional en esta entrega; la navegación es el alcance móvil.

## 5. Evidencias y pruebas
`evidencias/` contiene capturas obtenidas en Chromium a 390 px de ancho, un script Playwright reproducible y el resultado real. Para repetir: instalar Playwright y Chromium, ejecutar `python evidencias/test_mobile.py` (ajustar ruta del navegador si es necesario). Las pruebas Django están preparadas en `peliculas/tests.py`; ejecutar localmente o en Actions. La compilación Android necesita SDK 35 y Gradle 8.9; se configuró CI para obtener APK.

## Despliegue asistido
Consultar `DEPLOY.md` para el procedimiento seguro en un VPS compartido. El APK es complementario; no es exigido explícitamente por la pauta.

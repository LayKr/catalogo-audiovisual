# Ciné Archivo | APTC106 – Semana 9

Modernización académica del ejemplo `simple-crud-django-master` (ZIP APTC106_s6_crud2.zip, Django 1.11.6) y del Catálogo audiovisual CRUD documentado en la Sumativa 2. Se conservan BaseName, Categories, Movies, sus campos y la relación película/categoría; se reorganizan los módulos en `catalogo` y `peliculas`. No se recibió la propuesta de semana 8; las mejoras se derivan de las conclusiones de semana 6 y deben contrastarse con ella antes de entregar.

## Qué incluye
- Django 5.2, SQLite, autenticación, CRUD de películas y categorías, búsqueda, filtrado, paginación, permisos de escritura y carga de imágenes.
- Portada pública del proyecto en GitHub Pages (`docs/index.html`) que identifica el alcance de cada experiencia.
- Demostración web estática (`docs/demo-web/`) con login simulado, CRUD completo, categorías, búsqueda, filtros, paginación y persistencia mediante `localStorage`.
- Prototipo móvil navegable (`docs/prototipo-movil/`) con datos ficticios. El APK envuelve esas vistas locales en un WebView Android sin conexión al backend.
- Docker y GitHub Actions para pruebas Django, prueba integral de las demos públicas y compilación de APK.

## Entregables publicados
- Presentación del proyecto: https://laykr.github.io/catalogo-audiovisual/
- Demostración web estática: https://laykr.github.io/catalogo-audiovisual/demo-web/
- Prototipo móvil interactivo: https://laykr.github.io/catalogo-audiovisual/prototipo-movil/
- Aplicación Django real: https://catalogo.datalynk.cl/
- Galería pública de mockups: https://laykr.github.io/catalogo-audiovisual/mockups/
- Mockups editables en Figma: https://www.figma.com/design/m6XeE7VeQJa9og5jpS8Kcm
- APK Android público: https://laykr.github.io/catalogo-audiovisual/downloads/cine-archivo-demo.apk
- GitHub Actions: https://github.com/LayKr/catalogo-audiovisual/actions
- Repositorio: https://github.com/LayKr/catalogo-audiovisual

### Alcance de las versiones

| Versión | Persistencia | Autenticación | Propósito |
| --- | --- | --- | --- |
| Demo web en Pages | `localStorage` del navegador | Simulada; acepta valores no vacíos | Revisar CRUD, búsqueda, filtros y paginación sin servidor |
| Prototipo móvil | Estado temporal de la vista | Simulada | Revisar diseño y navegación móvil, también dentro del APK |
| Django cloud | SQLite y volumen persistente del servidor | Django real con permisos | Validar la aplicación backend desplegada |

Todos los datos incluidos en GitHub Pages son ficticios. Las demos estáticas no envían información al backend ni contienen secretos.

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

## 2. Publicación GitHub Pages y demos

GitHub Pages publica la carpeta `/docs` de la rama `main`. La portada enlaza todas las experiencias sin requerir inicio de sesión. La demo web conserva sus cambios en el navegador; para volver a los datos ficticios originales, usar **Categorías > Restablecer datos ficticios**.

Para probar localmente desde la raíz del repositorio:

```bash
python -m http.server 4173 --directory docs
# abrir http://127.0.0.1:4173/
```

Las pruebas de navegación están en `evidencias/test_pages_demo.mjs`. Ejecutan login simulado, creación, edición, consulta y eliminación de películas; categorías; filtros; paginación; persistencia; portada y prototipo móvil. El workflow **Validar demos de GitHub Pages** las ejecuta en Chromium. El workflow **Compilar APK de prototipo** también conserva el artefacto `catalogo-apk`. El APK debug es para demostración académica, no para producción.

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
`evidencias/` contiene capturas reales, scripts reproducibles y resultados de validación. Para la demo de Pages, ejecutar `npm install`, iniciar el servidor local indicado arriba y luego `npm run test:pages`. Para el prototipo móvil original, ejecutar `python evidencias/test_mobile.py` (ajustar la ruta del navegador si es necesario). Las pruebas Django están en `peliculas/tests.py`. La compilación Android necesita SDK 35 y Gradle 8.9.

## Despliegue asistido
Consultar `DEPLOY.md` para el procedimiento seguro en un VPS compartido. El APK es complementario; no es exigido explícitamente por la pauta.

# Validación de entrega — 29-11-2026

## Publicación

- Repositorio público: https://github.com/LayKr/catalogo-audiovisual
- Primer commit conservado: `8e7871d60238e09977f61f5adf23791b5729dad6`.
- Demo estática: https://laykr.github.io/catalogo-audiovisual/ (HTTP 200).
- Backend: `https://catalogo.datalynk.cl/`, desplegado y validado públicamente por HTTPS mediante Cloudflare.
- Mockups editables: https://www.figma.com/design/m6XeE7VeQJa9og5jpS8Kcm

## Pruebas

- Django local: 17 pruebas aprobadas en 27,497 s.
- Django en la imagen de producción: 17 pruebas aprobadas en 27,797 s.
- `manage.py check`: sin problemas.
- `makemigrations --check --dry-run`: sin cambios.
- Playwright/Chrome a 390 px: navegación móvil aprobada y sin errores JavaScript.
- Rediseño del 30-11-2026: Chrome a 1440 × 1000 y 390 × 844, sin desbordamiento horizontal ni errores JavaScript.
- Prototipo Pages unificado con la identidad visual de Ciné Archivo; flujo completo de 01 a 07 revalidado en Chrome.
- Smoke de producción: CSRF, autenticación, permisos, CRUD, borrado protegido, búsqueda, filtro, paginación y privacidad de imágenes aprobados.
- Persistencia tras reinicio: 1 usuario, 3 películas y 2 categorías.

## CI y APK

- Pruebas Django: https://github.com/LayKr/catalogo-audiovisual/actions/runs/46522588560
- Compilación Android: https://github.com/LayKr/catalogo-audiovisual/actions/runs/46522588967
- GitHub Pages: https://github.com/LayKr/catalogo-audiovisual/actions/runs/46522587022
- Artefacto de CI: `catalogo-apk` (9.891 bytes; ID 15341403426).

## Operación y recuperación

- Proyecto aislado en `/opt/cine-catalogo`; solo publica `127.0.0.1:8085` hacia Nginx.
- Servicio Docker Compose `cine-catalogo`, usuario sin privilegios, `no-new-privileges`, límites de 512 MiB y 1 CPU.
- Secretos fuera de Git; `.env` y credenciales con modo 600.
- Copia coherente: `/opt/cine-catalogo/private/backups/20261129-232652` (`catalogo.sqlite3`, `media.tar.gz`, `SHA256SUMS`, modo 600).
- Los contenedores y sitios existentes del VPS no fueron modificados ni reiniciados.

## Capturas

- `08_repositorio_github.png`: repositorio público e historial.
- `09_primer_commit.png`: commit inicial preservado.
- `10_demo_publica.png`: demo publicada en GitHub Pages.
- `11_healthz_cloud.png`: endpoint cloud saludable.
- `12_login_cloud.png`: inicio de sesión del backend.
- `13_catalogo_cloud.png`: catálogo autenticado con datos persistentes.
- `14_login_redisenado.png`: nuevo acceso de escritorio con identidad cinematográfica.
- `15_catalogo_redisenado.png`: nuevo catálogo de escritorio con hero, filtros y tarjetas.
- `16_catalogo_movil_redisenado.png`: adaptación móvil del nuevo catálogo.
- `17_mockups_figma.png`: tablero editable de seis pantallas y sistema visual creado en Figma.

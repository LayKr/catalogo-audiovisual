# Despliegue aislado en VPS compartido

## Antes de tocar el servidor
Inspeccionar `docker compose version`, `docker ps`, `ss -lntp`, proxy activo, DNS y recursos. No detener, actualizar o reconfigurar servicios ajenos al catálogo. Crear un directorio dedicado (por ejemplo `/opt/cine-catalogo`) y verificar que no contenga otro proyecto. Confirmar el subdominio disponible (sugerido `catalogo.datalynk.cl`). Si faltan permisos, acceso DNS o autenticación GitHub, informar y solicitar la acción puntual al propietario.

## Configuración y arranque
Copiar `.env.example` a `.env` únicamente si no existe; permisos 600. Generar una clave aleatoria propia (mínimo 50 caracteres), poner `DJANGO_DEBUG=False`, configurar el host y origen HTTPS reales y seleccionar un puerto libre (8085 sugerido). No mostrar claves en salida ni guardarlas en Git. Mantener la publicación del puerto en loopback y el volumen persistente. No ejecutar `docker system prune`, `down -v` ni cambios globales.

```bash
docker compose config --quiet
docker compose build
docker compose run --rm catalogo python manage.py check
docker compose run --rm -e DJANGO_DEBUG=True catalogo python manage.py makemigrations --check --dry-run
docker compose run --rm -e DJANGO_DEBUG=True catalogo python manage.py test
docker compose up -d
```
Si las pruebas fallan, corregir la causa en el código, repetirlas y no certificar el resultado antes de aprobarlas. Crear datos ficticios con `docker compose exec catalogo python manage.py seed_demo`. Crear un administrador privado y, si se requiere acceso docente, una cuenta lectora dedicada mediante mecanismos interactivos; nunca publicar contraseñas en Git o el informe. La demo pública `/demo/` no necesita cuenta.

## Proxy y verificación
Usar el proxy existente y su mecanismo de certificados, sin reemplazar configuraciones ajenas. Si es Nginx, añadir únicamente el sitio nuevo, redirigir HTTP a HTTPS y usar `proxy_pass http://127.0.0.1:PUERTO;`, `proxy_set_header Host $host;`, `proxy_set_header X-Forwarded-Proto $scheme;`, `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` y `client_max_body_size 6m;`. Validar `nginx -t` antes de recargar. Si el proxy está dentro de Docker, usar su red y el servicio apropiado, evitando abrir Gunicorn a Internet. Configurar DNS y TLS únicamente para el subdominio autorizado.

Verificar `https://HOST/healthz/` (200 y JSON `{"status":"ok"}`), `https://HOST/demo/` (200 y navegación funcional), `/login/`, acceso protegido a `/`, CRUD autenticado, permisos, búsqueda, filtros, paginación e imágenes. Ejecutar `docker compose exec catalogo python manage.py check --deploy`; registrar advertencias reales y corregir las aplicables. Revisar logs sin exponer datos sensibles. Comprobar persistencia tras reiniciar solo este servicio; respaldar SQLite mediante su API de backup y los medios de `/data` en un destino privado. No modificar el volumen de otros proyectos.

## Evidencias académicas
Publicar código saneado en GitHub público, conservar historial si está disponible y comprobar el primer commit. No publicar `.env`, bases de datos, claves, credenciales ni el informe con datos personales. Habilitar Pages desde `main` / `docs` si se desea como demostración adicional. Registrar URLs reales, hash de commit, salida de pruebas, fecha y capturas de GitHub, demo y web desplegada (sin secretos). APK es opcional: no bloquear la entrega por él. No afirmar que se ejecutó o aprobó algo sin evidencia. Mantener la nota de que la propuesta de semana 8 y lectura RA-MA no estaban disponibles.

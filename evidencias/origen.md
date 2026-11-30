# Trazabilidad de cambios
Base inspeccionada: APTC106_s6_crud2.zip, simple-crud-django-master (2017, Django 1.11.6). El código modernizado conserva las entidades y la estructura MVT, pero reorganiza archivos y sustituye plantillas Materialize por CSS local. No se distribuye el ZIP original porque no incluye licencia explícita.

| Original | Modernización |
|---|---|
| apps/movies/models.py: BaseName, Categories, Movies | peliculas/models.py: mismos nombres y campos; descripción ampliada, categoría protegida, imagen opcional |
| apps/movies/views.py: autenticación y CRUD | peliculas/views.py + vistas auth de Django: 404 controlado, archivos en edición, POST/CSRF para borrar, permisos y paginación |
| apps/movies/forms.py: fields='__all__' | peliculas/forms.py: campos explícitos, validación de imagen y edad |
| crud/settings.py y requierements.txt | catalogo/settings.py y requirements.txt: Django 5.2, configuración por entorno, Docker |
| tests.py sin casos | peliculas/tests.py: pruebas automatizadas preparadas |

La Sumativa 2 es la fuente de las mejoras de continuidad; la propuesta formal de semana 8 no fue aportada. No se afirma una equivalencia sin verificar.

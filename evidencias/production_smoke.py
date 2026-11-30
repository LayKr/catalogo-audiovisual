"""Verificación controlada para ejecutar con `manage.py shell` en producción.

Crea registros con prefijo reservado, prueba las vistas con CSRF estricto y
elimina todos los datos y archivos temporales al terminar, incluso si falla.
"""

from io import BytesIO
import re

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client
from django.urls import reverse

from peliculas.models import Categories, Movies


HOST = "catalogo.datalynk.cl"
CATEGORY_NAME = "Smoke categoría"
MOVIE_PREFIX = "Smoke temporal"
READER_NAME = "smoke_reader"


def request(client, method, path, data=None, token=None):
    kwargs = {"secure": True, "HTTP_HOST": HOST}
    if method == "post":
        kwargs["HTTP_ORIGIN"] = f"https://{HOST}"
    if token:
        kwargs["HTTP_X_CSRFTOKEN"] = token
    if method == "get":
        return client.get(path, **kwargs)
    return getattr(client, method)(path, data or {}, **kwargs)


def cleanup():
    for movie in Movies.objects.filter(name__startswith=MOVIE_PREFIX):
        if movie.image:
            movie.image.delete(save=False)
        movie.delete()
    Categories.objects.filter(name=CATEGORY_NAME).delete()
    get_user_model().objects.filter(username=READER_NAME).delete()


def run():
    cleanup()
    users = get_user_model()
    admin = users.objects.get(username="catalogo_admin")
    client = Client(enforce_csrf_checks=True)
    client.force_login(admin)

    form = request(client, "get", reverse("categories_new"))
    assert form.status_code == 200
    token = client.cookies["csrftoken"].value
    rejected = request(
        Client(enforce_csrf_checks=True),
        "post",
        reverse("categories_new"),
        {"name": CATEGORY_NAME, "minimum_age": 7},
    )
    assert rejected.status_code == 403

    created = request(
        client,
        "post",
        reverse("categories_new"),
        {"name": CATEGORY_NAME, "minimum_age": 7},
        token,
    )
    assert created.status_code == 302
    category = Categories.objects.get(name=CATEGORY_NAME)

    image_data = BytesIO()
    Image.new("RGB", (8, 8), "blue").save(image_data, format="PNG")
    upload = SimpleUploadedFile(
        "smoke.png", image_data.getvalue(), content_type="image/png"
    )
    created = request(
        client,
        "post",
        reverse("movies_new"),
        {
            "name": f"{MOVIE_PREFIX} 0",
            "description": "Verificación temporal",
            "release_date": "2026-11-29",
            "category": category.pk,
            "image": upload,
        },
        token,
    )
    assert created.status_code == 302
    movie = Movies.objects.get(name=f"{MOVIE_PREFIX} 0")
    image_name = movie.image.name
    image_storage = movie.image.storage

    Movies.objects.bulk_create(
        [
            Movies(
                name=f"{MOVIE_PREFIX} {index}",
                description="Paginación temporal",
                release_date="2026-11-29",
                category=category,
            )
            for index in range(1, 7)
        ]
    )
    first_page = request(client, "get", f"/?q={MOVIE_PREFIX.replace(' ', '+')}")
    second_page = request(
        client, "get", f"/?q={MOVIE_PREFIX.replace(' ', '+')}&page=2"
    )
    assert first_page.status_code == second_page.status_code == 200
    title_pattern = rb">Smoke temporal [0-6]</a>"
    assert len(re.findall(title_pattern, first_page.content)) == 6
    assert len(re.findall(title_pattern, second_page.content)) == 1
    assert request(client, "get", f"/?category={category.pk}").status_code == 200
    assert request(client, "get", reverse("detail", args=[movie.pk])).status_code == 200
    image_response = request(client, "get", movie.image.url)
    assert image_response.status_code == 200
    assert image_response["Content-Type"] == "image/png"
    image_response.close()

    updated = request(
        client,
        "post",
        reverse("movies_edit", args=[movie.pk]),
        {
            "name": movie.name,
            "description": "Editado",
            "release_date": "2026-11-29",
            "category": category.pk,
        },
        token,
    )
    assert updated.status_code == 302
    movie.refresh_from_db()
    assert movie.description == "Editado"

    reader = users.objects.create_user(READER_NAME)
    client.force_login(reader)
    assert request(client, "get", reverse("movies_new")).status_code == 403
    assert request(client, "get", reverse("detail", args=[movie.pk])).status_code == 200
    client.logout()
    assert request(client, "get", movie.image.url).status_code == 302

    client.force_login(admin)
    assert request(
        client, "get", reverse("movies_delete", args=[movie.pk])
    ).status_code == 200
    token = client.cookies["csrftoken"].value
    deleted = request(
        client,
        "post",
        reverse("movies_delete", args=[movie.pk]),
        token=token,
    )
    assert deleted.status_code == 302
    assert not Movies.objects.filter(pk=movie.pk).exists()
    image_storage.delete(image_name)
    deleted = request(
        client,
        "post",
        reverse("categories_delete", args=[category.pk]),
        token=token,
    )
    assert deleted.status_code == 200
    assert b"No se puede eliminar" in deleted.content


try:
    run()
    print(
        "PRODUCTION_SMOKE_OK: CSRF, auth, permissions, CRUD, protected delete, "
        "search, filter, pagination, image privacy"
    )
finally:
    cleanup()

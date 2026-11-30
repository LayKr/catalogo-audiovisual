from django.core.management.base import BaseCommand
from peliculas.models import Categories, Movies

class Command(BaseCommand):
    help = 'Carga ejemplos ficticios sin crear cuentas ni contraseñas.'
    def handle(self, *args, **options):
        for name, desc, date, category, age in [
            ('Viaje Estelar','Una tripulación explora un sistema desconocido.','2026-09-18','Ciencia ficción',12),
            ('Horizonte Azul','Una familia reconstruye su historia junto al mar.','2026-06-07','Drama',12),
            ('La Última Estación','Dos desconocidos coinciden durante una noche decisiva.','2026-03-22','Drama',14),
        ]:
            cat, _ = Categories.objects.get_or_create(name=category, defaults={'minimum_age':age})
            Movies.objects.get_or_create(name=name, defaults={'description':desc,'release_date':date,'category':cat})
        self.stdout.write(self.style.SUCCESS('Datos demostrativos disponibles.'))

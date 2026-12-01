from io import BytesIO
from tempfile import TemporaryDirectory
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client,TestCase,override_settings
from django.contrib.auth.models import User
from django.urls import reverse
from .models import Movies,Categories
class CatalogTests(TestCase):
    def setUp(self):
        self.admin=User.objects.create_superuser('admin','admin@example.test','test-pass')
        self.reader=User.objects.create_user('reader',password='test-pass')
        self.cat=Categories.objects.create(name='Drama',minimum_age=12)
        self.movie=Movies.objects.create(name='Horizonte Azul',description='Mar',release_date='2026-06-07',category=self.cat)
    def test_login_required(self): self.assertEqual(self.client.get('/').status_code,302)
    def test_search(self):
        self.client.force_login(self.reader); self.assertContains(self.client.get('/?q=Horizonte'),'Horizonte Azul'); self.assertNotContains(self.client.get('/?q=zzz'),'Horizonte Azul')
    def test_reader_cannot_edit(self):
        self.client.force_login(self.reader); self.assertEqual(self.client.get(reverse('movies_edit',args=[self.movie.pk])).status_code,403)
    def test_reader_cannot_use_write_routes(self):
        self.client.force_login(self.reader)
        for name,args in [('movies_new',[]),('movies_delete',[self.movie.pk]),('categories_new',[]),('categories_edit',[self.cat.pk]),('categories_delete',[self.cat.pk])]:
            self.assertEqual(self.client.get(reverse(name,args=args)).status_code,403)
    def test_movie_create(self):
        self.client.force_login(self.admin); self.assertEqual(self.client.post(reverse('movies_new'),{'name':'Viaje Estelar','description':'Espacio','release_date':'2026-09-18','category':self.cat.pk}).status_code,302); self.assertTrue(Movies.objects.filter(name='Viaje Estelar').exists())
    def test_movie_update(self):
        self.client.force_login(self.admin); self.client.post(reverse('movies_edit',args=[self.movie.pk]),{'name':'Nuevo','description':'Mar','release_date':'2026-06-07','category':self.cat.pk}); self.movie.refresh_from_db(); self.assertEqual(self.movie.name,'Nuevo')
    def test_delete_confirmation(self):
        self.client.force_login(self.admin); url=reverse('movies_delete',args=[self.movie.pk]); self.client.get(url); self.assertTrue(Movies.objects.filter(pk=self.movie.pk).exists()); self.client.post(url); self.assertFalse(Movies.objects.filter(pk=self.movie.pk).exists())
    def test_category_create(self):
        self.client.force_login(self.admin); self.client.post(reverse('categories_new'),{'name':'Acción','minimum_age':14}); self.assertTrue(Categories.objects.filter(name='Acción').exists())
    def test_category_protected(self):
        self.client.force_login(self.admin); response=self.client.post(reverse('categories_delete',args=[self.cat.pk])); self.assertContains(response,'No se puede eliminar'); self.assertTrue(Categories.objects.filter(pk=self.cat.pk).exists())
    def test_missing_detail(self):
        self.client.force_login(self.reader); self.assertEqual(self.client.get(reverse('detail',args=[9999])).status_code,404)
    def test_category_update(self):
        self.client.force_login(self.admin); self.client.post(reverse('categories_edit',args=[self.cat.pk]),{'name':'Drama nuevo','minimum_age':14}); self.cat.refresh_from_db(); self.assertEqual(self.cat.name,'Drama nuevo')
    def test_pagination(self):
        for i in range(7): Movies.objects.create(name=f'Película {i}',description='Demo',release_date='2026-01-01',category=self.cat)
        self.client.force_login(self.reader); self.assertEqual(len(self.client.get('/').context['page'].object_list),6); self.assertEqual(len(self.client.get('/?page=2').context['page'].object_list),2)
    def test_category_filter(self):
        other=Categories.objects.create(name='Comedia',minimum_age=0)
        Movies.objects.create(name='Risa',description='Demo',release_date='2026-01-01',category=other)
        self.client.force_login(self.reader); response=self.client.get(f'/?category={self.cat.pk}')
        self.assertContains(response,'Horizonte Azul'); self.assertNotContains(response,'Risa')
    def test_mutation_requires_csrf(self):
        client=Client(enforce_csrf_checks=True); client.force_login(self.admin)
        response=client.post(reverse('movies_new'),{'name':'Sin token','description':'Demo','release_date':'2026-01-01','category':self.cat.pk})
        self.assertEqual(response.status_code,403); self.assertFalse(Movies.objects.filter(name='Sin token').exists())
    def test_image_upload_is_private_and_served_as_image(self):
        image=BytesIO(); Image.new('RGB',(8,8),'blue').save(image,format='PNG')
        upload=SimpleUploadedFile('poster.png',image.getvalue(),content_type='image/png')
        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            self.client.force_login(self.admin)
            response=self.client.post(reverse('movies_new'),{'name':'Con imagen','description':'Demo','release_date':'2026-01-01','category':self.cat.pk,'image':upload})
            self.assertEqual(response.status_code,302)
            movie=Movies.objects.get(name='Con imagen'); media_url=movie.image.url
            self.client.logout(); self.assertEqual(self.client.get(media_url).status_code,302)
            self.client.force_login(self.reader); response=self.client.get(media_url)
            self.assertEqual(response.status_code,200); self.assertEqual(response['Content-Type'],'image/png')
            response.close()

    def test_mobile_demo_public(self):
        response=self.client.get('/demo/')
        self.assertEqual(response.status_code,200)
        self.assertIn(b'app.js',b''.join(response.streaming_content))
        theme=self.client.get('/demo/theme.css')
        self.assertEqual(theme.status_code,200)
        self.assertEqual(theme['Content-Type'],'text/css; charset=utf-8')
        theme.close()
        script=self.client.get('/demo/app.js')
        self.assertEqual(script.status_code,200)
        self.assertEqual(script['Content-Type'],'text/javascript; charset=utf-8')
        self.assertIn(b'Ingresar al cat',b''.join(script.streaming_content))
        script.close()
    def test_health(self):
        self.assertEqual(self.client.get('/healthz/').json(),{'status':'ok'})

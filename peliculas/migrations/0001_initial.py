from django.db import migrations,models
import django.db.models.deletion
class Migration(migrations.Migration):
    initial=True
    dependencies=[]
    operations=[
        migrations.CreateModel(name='Categories',fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')),('name',models.CharField(max_length=150,verbose_name='Nombre')),('created',models.DateTimeField(auto_now_add=True)),('updated',models.DateTimeField(auto_now=True)),('minimum_age',models.PositiveSmallIntegerField(default=0,verbose_name='Edad mínima'))],options={'ordering':['name','pk'],'verbose_name_plural':'Categorías'}),
        migrations.CreateModel(name='Movies',fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')),('name',models.CharField(max_length=150,verbose_name='Nombre')),('created',models.DateTimeField(auto_now_add=True)),('updated',models.DateTimeField(auto_now=True)),('description',models.TextField(verbose_name='Descripción')),('image',models.ImageField(blank=True,upload_to='movies/',verbose_name='Imagen')),('release_date',models.DateField(verbose_name='Fecha de publicación')),('category',models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,to='peliculas.categories',verbose_name='Categoría'))],options={'ordering':['name','pk'],'verbose_name_plural':'Películas'})]

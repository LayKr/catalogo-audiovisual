from django.db import models
class BaseName(models.Model):
    name=models.CharField('Nombre',max_length=150)
    created=models.DateTimeField(auto_now_add=True)
    updated=models.DateTimeField(auto_now=True)
    class Meta: abstract=True
    def __str__(self): return self.name
class Categories(BaseName):
    minimum_age=models.PositiveSmallIntegerField('Edad mínima',default=0)
    class Meta: ordering=['name','pk']; verbose_name_plural='Categorías'
class Movies(BaseName):
    description=models.TextField('Descripción')
    image=models.ImageField('Imagen',upload_to='movies/',blank=True)
    release_date=models.DateField('Fecha de publicación')
    category=models.ForeignKey(Categories,on_delete=models.PROTECT,verbose_name='Categoría')
    class Meta: ordering=['name','pk']; verbose_name_plural='Películas'

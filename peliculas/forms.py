from django import forms
from .models import Movies,Categories
class MoviesForm(forms.ModelForm):
    class Meta:
        model=Movies; fields=['name','description','image','release_date','category']
        widgets={'release_date':forms.DateInput(format='%Y-%m-%d',attrs={'type':'date'})}
    def clean_image(self):
        image=self.cleaned_data.get('image')
        if image and image.size>5*1024*1024: raise forms.ValidationError('Máximo 5 MB.')
        if image and getattr(image,'image',None) and image.image.format not in {'JPEG','PNG','GIF','WEBP'}: raise forms.ValidationError('Utiliza JPEG, PNG, GIF o WebP.')
        return image
class CategoriesForm(forms.ModelForm):
    class Meta: model=Categories; fields=['name','minimum_age']
    def clean_minimum_age(self):
        age=self.cleaned_data['minimum_age']
        if age>18: raise forms.ValidationError('Debe estar entre 0 y 18.')
        return age

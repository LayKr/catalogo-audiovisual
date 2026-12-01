from django.contrib.auth.decorators import login_required,permission_required
from django.core.paginator import Paginator
from django.core.exceptions import SuspiciousFileOperation
from django.db.models import Q
from django.db.models.deletion import ProtectedError
from django.shortcuts import render,get_object_or_404,redirect
from django.http import FileResponse,Http404
from PIL import Image
from django.conf import settings
from django.utils._os import safe_join
from .models import Movies,Categories
from .forms import MoviesForm,CategoriesForm
@login_required
def movies(request):
    q=request.GET.get('q','').strip(); cat=request.GET.get('category','')
    rows=Movies.objects.select_related('category').all()
    if q: rows=rows.filter(Q(name__icontains=q)|Q(description__icontains=q))
    if cat.isdigit(): rows=rows.filter(category_id=int(cat))
    return render(request,'peliculas/list.html',{'page':Paginator(rows,6).get_page(request.GET.get('page')),'q':q,'cat':cat,'categories':Categories.objects.all()})
@login_required
def detail(request,pk): return render(request,'peliculas/detail.html',{'movie':get_object_or_404(Movies,pk=pk)})
@login_required
def categories(request): return render(request,'peliculas/categories.html',{'rows':Categories.objects.all()})
@login_required
def edit(request,kind,pk=None):
    model,form,back=(Movies,MoviesForm,'movies') if kind=='movies' else (Categories,CategoriesForm,'categories')
    action='change' if pk else 'add'
    if not request.user.has_perm(f'peliculas.{action}_{model._meta.model_name}'):
        from django.core.exceptions import PermissionDenied
        raise PermissionDenied
    obj=get_object_or_404(model,pk=pk) if pk else None
    f=form(request.POST or None,request.FILES or None,instance=obj)
    if request.method=='POST' and f.is_valid(): f.save(); return redirect(back)
    return render(request,'peliculas/form.html',{'form':f,'back':back,'title':('Editar' if pk else 'Crear')+(' película' if kind=='movies' else ' categoría')})
@login_required
def delete(request,kind,pk):
    model,back=(Movies,'movies') if kind=='movies' else (Categories,'categories')
    if not request.user.has_perm(f'peliculas.delete_{model._meta.model_name}'):
        from django.core.exceptions import PermissionDenied
        raise PermissionDenied
    obj=get_object_or_404(model,pk=pk); error=''
    if request.method=='POST':
        try: obj.delete(); return redirect(back)
        except ProtectedError: error='No se puede eliminar una categoría con películas asociadas.'
    return render(request,'peliculas/delete.html',{'obj':obj,'back':back,'error':error})
@login_required
def media(request,filename):
    try:
        path=safe_join(settings.MEDIA_ROOT,filename)
        with Image.open(path) as img:
            content_type={'JPEG':'image/jpeg','PNG':'image/png','GIF':'image/gif','WEBP':'image/webp'}.get(img.format)
        if not content_type: raise Http404
        return FileResponse(open(path,'rb'),content_type=content_type)
    except (OSError,ValueError,SuspiciousFileOperation): raise Http404


def mobile_demo(request):
    return FileResponse((settings.BASE_DIR / 'docs' / 'mobile-backend.html').open('rb'), content_type='text/html; charset=utf-8')


def mobile_demo_theme(request):
    return FileResponse((settings.BASE_DIR / 'docs' / 'theme.css').open('rb'), content_type='text/css; charset=utf-8')

def mobile_demo_script(request):
    return FileResponse((settings.BASE_DIR / 'docs' / 'app.js').open('rb'), content_type='text/javascript; charset=utf-8')


def health(request):
    from django.db import connection
    from django.db.utils import DatabaseError
    from django.http import JsonResponse
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
    except DatabaseError:
        return JsonResponse({'status':'unavailable'}, status=503)
    return JsonResponse({'status':'ok'})

from django.urls import path
from . import views
urlpatterns=[path('',views.movies,name='movies'),path('movies/<int:pk>/',views.detail,name='detail'),path('categories/',views.categories,name='categories')]
for kind in ('movies','categories'):
    urlpatterns += [path(f'{kind}/new/',views.edit,{'kind':kind},name=f'{kind}_new'),path(f'{kind}/<int:pk>/edit/',views.edit,{'kind':kind},name=f'{kind}_edit'),path(f'{kind}/<int:pk>/delete/',views.delete,{'kind':kind},name=f'{kind}_delete')]

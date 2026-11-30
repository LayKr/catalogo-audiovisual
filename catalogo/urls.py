from django.urls import path,include
from django.contrib import admin
from django.contrib.auth import views as auth
from peliculas import views
urlpatterns=[path('admin/',admin.site.urls),path('login/',auth.LoginView.as_view(),name='login'),path('logout/',auth.LogoutView.as_view(),name='logout'),path('',include('peliculas.urls')),path('media/<path:filename>',views.media,name='media')]

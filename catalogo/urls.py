from django.urls import path,include
from django.contrib import admin
from django.contrib.auth import views as auth
from peliculas import views
urlpatterns=[path('demo/',views.mobile_demo,name='mobile_demo'),path('demo/theme.css',views.mobile_demo_theme,name='mobile_demo_theme'),path('demo/app.js',views.mobile_demo_script,name='mobile_demo_script'),path('healthz/',views.health,name='health'),path('admin/',admin.site.urls),path('login/',auth.LoginView.as_view(),name='login'),path('logout/',auth.LogoutView.as_view(),name='logout'),path('',include('peliculas.urls')),path('media/<path:filename>',views.media,name='media')]

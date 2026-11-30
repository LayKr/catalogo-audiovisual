import os
from pathlib import Path
BASE_DIR=Path(__file__).resolve().parent.parent
DEBUG=os.getenv('DJANGO_DEBUG','True').lower()=='true'
SECRET_KEY=os.getenv('DJANGO_SECRET_KEY') or ('local-development-only-not-for-production' if DEBUG else '')
if not SECRET_KEY or (not DEBUG and (len(SECRET_KEY)<50 or SECRET_KEY.startswith('REEMPLAZAR'))):
    raise RuntimeError('Configure DJANGO_SECRET_KEY con una clave aleatoria de al menos 50 caracteres')
ALLOWED_HOSTS=[x.strip() for x in os.getenv('DJANGO_ALLOWED_HOSTS','localhost,127.0.0.1').split(',') if x.strip()]
if not DEBUG and (not ALLOWED_HOSTS or '*' in ALLOWED_HOSTS):
    raise RuntimeError('Configure hosts explícitos de producción')
CSRF_TRUSTED_ORIGINS=[x for x in os.getenv('DJANGO_CSRF_ORIGINS','').split(',') if x]
INSTALLED_APPS=['django.contrib.admin','django.contrib.auth','django.contrib.contenttypes','django.contrib.sessions','django.contrib.messages','django.contrib.staticfiles','peliculas']
MIDDLEWARE=['django.middleware.security.SecurityMiddleware','whitenoise.middleware.WhiteNoiseMiddleware','django.contrib.sessions.middleware.SessionMiddleware','django.middleware.common.CommonMiddleware','django.middleware.csrf.CsrfViewMiddleware','django.contrib.auth.middleware.AuthenticationMiddleware','django.contrib.messages.middleware.MessageMiddleware','django.middleware.clickjacking.XFrameOptionsMiddleware']
ROOT_URLCONF='catalogo.urls'
TEMPLATES=[{'BACKEND':'django.template.backends.django.DjangoTemplates','APP_DIRS':True,'OPTIONS':{'context_processors':['django.template.context_processors.request','django.contrib.auth.context_processors.auth','django.contrib.messages.context_processors.messages']}}]
WSGI_APPLICATION='catalogo.wsgi.application'
DATA_DIR=Path(os.getenv('DATA_DIR',str(BASE_DIR)))
DATA_DIR.mkdir(parents=True,exist_ok=True)
DATABASES={'default':{'ENGINE':'django.db.backends.sqlite3','NAME':DATA_DIR/'db.sqlite3'}}
LANGUAGE_CODE='es-cl'; TIME_ZONE='America/Santiago'; USE_I18N=True; USE_TZ=True
STATIC_URL='/static/'; STATIC_ROOT=BASE_DIR/'staticfiles'
MEDIA_URL='/media/'; MEDIA_ROOT=DATA_DIR/'media'
DEFAULT_AUTO_FIELD='django.db.models.BigAutoField'
LOGIN_URL='login'; LOGIN_REDIRECT_URL='movies'; LOGOUT_REDIRECT_URL='login'
SESSION_COOKIE_SECURE=not DEBUG; CSRF_COOKIE_SECURE=not DEBUG
SECURE_SSL_REDIRECT=not DEBUG
SECURE_PROXY_SSL_HEADER=('HTTP_X_FORWARDED_PROTO','https')
X_FRAME_OPTIONS='DENY'

SECURE_HSTS_SECONDS=int(os.getenv("DJANGO_HSTS_SECONDS","0")) if not DEBUG else 0
SECURE_HSTS_INCLUDE_SUBDOMAINS=False
SECURE_HSTS_PRELOAD=False
AUTH_PASSWORD_VALIDATORS=[{"NAME":"django.contrib.auth.password_validation."+name} for name in ("UserAttributeSimilarityValidator","MinimumLengthValidator","CommonPasswordValidator","NumericPasswordValidator")]

FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home appuser
COPY . .
RUN mkdir -p /data && chown -R appuser:appuser /app /data
USER appuser
ENV DATA_DIR=/data
EXPOSE 8000
CMD ["sh","-c","python manage.py migrate && python manage.py collectstatic --noinput && exec gunicorn catalogo.wsgi:application --bind 0.0.0.0:8000 --workers 1"]

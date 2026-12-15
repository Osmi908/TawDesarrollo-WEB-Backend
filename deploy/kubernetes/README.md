# Despliegue en Kubernetes

1. Construye y publica las imágenes del frontend y backend en un registro de contenedores.
2. Sustituye `REEMPLAZAR` en las referencias de imagen y cambia el dominio de ejemplo por el dominio del curso.
3. Crea el secreto sin guardarlo en Git: `kubectl create secret generic moda-caprichos-secrets --from-literal=JWT_SECRET=<secreto-aleatorio-de-32-caracteres> --from-literal=ADMIN_PASSWORD=<clave-admin> --from-literal=SMTP_HOST=<host> --from-literal=SMTP_USER=<usuario> --from-literal=SMTP_PASSWORD=<clave> --from-literal=SMTP_FROM='Moda y Caprichos <correo-remitente>'`.
4. Asegura un Ingress Controller nginx y una StorageClass disponible para SQLite.
5. Ejecuta `kubectl apply -f deploy/kubernetes/app.yaml` y comprueba `kubectl get pods,svc,ingress,pvc`.

SQLite usa una sola réplica del backend y un volumen persistente. Para escalar horizontalmente, se debe migrar a una base de datos compartida.

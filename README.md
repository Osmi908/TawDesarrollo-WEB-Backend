# Moda y Caprichos · versión de trabajo

Aplicación React responsive organizada por módulos funcionales. Se conserva el flujo de tienda, reservas, compras, pagos, entregas y WhatsApp. Se agrega `backend/` con NestJS para autenticación segura, catálogo CRUD, auditoría y reportes.

## Probar los cambios en desarrollo

Necesitas Node.js 22+ y npm. Abre dos terminales en esta carpeta.

### 1. Inicia el backend NestJS

```powershell
cd "C:\Users\Osmar\Documents\ChatGPT\ventas live\ventas live trabajo\backend"
Copy-Item .env.example .env
```

Edita `backend/.env` y define `ADMIN_PASSWORD` y `JWT_SECRET` con valores propios. Luego:

```powershell
npm ci
npm run start:dev
```

La primera ejecución crea `admin@modaycaprichos.local` con la clave indicada en `ADMIN_PASSWORD`. SQLite se crea en `backend/data/moda.db`.

### 2. Inicia React

En la segunda terminal:

```powershell
cd "C:\Users\Osmar\Documents\ChatGPT\ventas live\ventas live trabajo"
Set-Content .env.local 'VITE_API_URL=http://localhost:3001/api'
npm install
npm run dev -- --port 5174
```

Abre `http://localhost:5174`. Swagger está en `http://localhost:3001/api/docs`.

## Recorrido para demostrar

1. Inicia sesión como administrador. Resuelve la suma CAPTCHA que aparece junto al formulario.
2. En **Productos y categorías**, registra una categoría y una prenda con precio y unidades. El producto se guarda en NestJS/SQLite y en el catálogo local de React.
3. Edita el producto registrando otra entrada. Luego usa **Dar de baja**: deja de publicarse y permanece en la base de datos.
4. Cierra sesión y vuelve a **Reportes y auditoría**. Allí se muestran ingresos/salidas con IP, user-agent y fecha; también puedes descargar el reporte PDF y mostrar el gráfico.
5. Intenta entrar tres veces con una contraseña errónea para demostrar el bloqueo de cinco minutos.
6. Registra una cuenta con contraseña segura y comprueba el nivel indicado. Para probar recuperación sin correo SMTP, solicita el token de demostración y úsalo con una contraseña nueva. Con SMTP configurado llega un enlace por correo.
7. Desde una ventana móvil/responsive prueba tienda, acceso y menú de administración.

## Qué cubre el backend

- NestJS + SQLite, validación de DTOs y JWT con rol.
- Registro/login, hash bcrypt, indicador de fortaleza, CAPTCHA de suma y bloqueo tras tres fallos.
- Recuperación con token hash de un solo uso, expiración de 30 minutos y envío SMTP opcional.
- Registro de ingreso/salida con usuario, IP, navegador (user-agent) y momento.
- CRUD de productos con eliminación lógica y sincronización del catálogo activo al frontend.
- PDF en `GET /api/reportes/pdf`; registros de acceso en `GET /api/reportes/accesos`.
- Swagger en `/api/docs`; salud en `/api/health`.
- Docker Compose y manifiestos Kubernetes preparados.

Los flujos comerciales que ya existían (reservas, compras, pagos y entregas) siguen guardándose en IndexedDB del navegador. El CRUD solicitado y la autenticación/reportes del backend funcionan en NestJS. El asistente IA sigue siendo la simulación opcional del proyecto.

## Docker Compose

Desde esta carpeta:

```powershell
Copy-Item .env.example .env
# Reemplaza JWT_SECRET y ADMIN_PASSWORD en .env.
docker compose up --build
```

Abre `http://localhost:8080`; Swagger estará en `http://localhost:8080/api/docs`. Detén el stack con `docker compose down`. Los datos quedan en el volumen `backend-data`.

## Kubernetes

El manifiesto está en `deploy/kubernetes/app.yaml`. Sustituye imágenes `ghcr.io/REEMPLAZAR`, dominio `moda.example.com` y secretos; configura un Ingress nginx y almacenamiento persistente. La guía está en `deploy/kubernetes/README.md`. SQLite usa una sola réplica; para escalar se requiere una base de datos compartida.

## Seguridad y entrega

La migración de IndexedDB elimina contraseñas que guardara la versión de demostración anterior; las credenciales nuevas solo se validan en el backend. No reutilices claves reales en este ejercicio.

La portada académica está en `entrega/index.html`; ya incluye Osmar Postigo Vera y el perfil `https://github.com/Osmi908`. Falta añadir el enlace del repositorio y la URL pública una vez que se creen y publiquen. No hay remoto Git configurado en este workspace.

# Moda y Caprichos

Proyecto individual para la materia **Desarrollo WEB Backend**. La aplicación ayuda al emprendimiento Moda y Caprichos a mostrar prendas, recibir reservas y coordinar ventas durante sus transmisiones en vivo.

## Enlaces

- Aplicación publicada: <https://tiktok-live-322v.vercel.app>
- API NestJS: <https://tiktoklive-fl5o.onrender.com/api/health>
- Documentación Swagger: <https://tiktoklive-fl5o.onrender.com/api/docs>
- Repositorio: <https://github.com/Osmi908/TiktokLive>
- Portada de entrega: [entrega/index.html](entrega/index.html)

## Requisitos del proyecto

| Punto | Estado | Evidencia / qué mostrar |
|---|---|---|
| Objetivo definido | Listo | Tienda web para el emprendimiento familiar; catálogo y coordinación de ventas. |
| Menú | Listo | Menú lateral distinto para cliente y administrador; en móvil se puede abrir y cerrar. |
| CRUD con baja lógica | Listo | Administración de productos. NestJS valida permisos y cambia `activo` a `0` al dar de baja. |
| Frontend React | Listo | Código en `src/`. |
| Backend NestJS | Listo | Código en `backend/src/`. |
| Validaciones | Listo | Expresiones regulares y DTOs con `class-validator`, por ejemplo en registro y productos. |
| Reporte PDF | Listo | Reportes permite elegir fechas, generar vista previa y descargar el PDF. |
| Gráfico estadístico | Listo | Reportes muestra indicadores comerciales. Esos indicadores vienen del almacenamiento local del navegador. |
| Fortaleza y hash de contraseña | Listo | Registro muestra débil/intermedia/fuerte; el backend guarda el hash con bcrypt. |
| Login, roles y CAPTCHA | Listo | Login con suma CAPTCHA; rutas administrativas exigen JWT y rol de administrador. |
| Bloqueo de acceso | Listo | Tres intentos y cinco minutos por defecto. Se ajusta con `LOGIN_MAX_ATTEMPTS` y `LOGIN_LOCK_MINUTES`. |
| Recuperar contraseña | Listo para demostración | Token de un uso, vence en 30 minutos. SMTP envía enlace; con `SIMULATE_EMAIL=true` se muestra el código de correo simulado en pantalla. |
| Log de acceso | Listo | Registra usuario, IP, user-agent, evento y fecha/hora en PostgreSQL o SQLite. |
| Vista móvil | Listo | Diseño Bootstrap responsive y menú adaptable. |
| Swagger / Scalar | Listo | Swagger en `/api/docs`. |
| Publicar en GitHub | Listo | <https://github.com/Osmi908/TiktokLive>. Comprueba que el último commit esté subido antes de exponerlo. |
| Sitio gratuito | Listo | Frontend en Vercel y API en Render; base de datos PostgreSQL en Supabase. |
| Docker | Configurado; falta mostrarlo ejecutándose en la defensa | `Dockerfile` y `docker-compose.yml`. Sigue la guía abajo y captura contenedores activos. |
| Kubernetes | Manifiesto preparado; falta desplegarlo en un clúster | `deploy/kubernetes/app.yaml` aún requiere imágenes propias, dominio, secretos, Ingress y almacenamiento. No se debe presentar como despliegue ya ejecutado. |
| Agente inteligente (opcional) | Simulado | Asistente de respuestas preparadas; explicar que es una demostración, no un modelo conectado a IA. |

### Alcance de los datos

El backend centraliza usuarios, autenticación, productos, baja lógica, accesos y reporte PDF. Las reservas, compras, pagos, entregas e indicadores comerciales actuales se guardan en IndexedDB del navegador. Por eso, esos datos de demostración no se comparten entre dispositivos. No describas todavía el sitio como un sistema comercial multiusuario completo.

## Probar localmente

Requisitos: Node.js 22 o posterior y npm. Abre dos terminales desde esta carpeta.

### Terminal 1: backend

```powershell
cd backend
Copy-Item .env.example .env
```

Edita `backend/.env` y cambia `JWT_SECRET` y `ADMIN_PASSWORD` por valores propios. Para recuperar una contraseña durante la defensa, puedes usar `SIMULATE_EMAIL=true`. Después ejecuta:

```powershell
npm ci
npm run start:dev
```

La base local SQLite se crea en `backend/data/moda.db`. El administrador inicial usa el correo `admin@modaycaprichos.local` y la contraseña que configuraste como `ADMIN_PASSWORD`.

### Terminal 2: frontend

```powershell
Set-Content .env.local 'VITE_API_URL=http://localhost:3001/api'
npm ci
npm run dev -- --port 5174
```

Abre <http://localhost:5174>. Swagger local: <http://localhost:3001/api/docs>.

## Recorrido corto para la defensa

1. Entra como administrador, resuelve el CAPTCHA y muestra el menú lateral.
2. Crea un producto, edítalo y usa **Dar de baja**. Explica que la fila queda en la base de datos con `activo=0`.
3. Cierra sesión. Registra un cliente con contraseña segura y muestra el nivel de fortaleza.
4. En el login, escribe una contraseña incorrecta tres veces y muestra el bloqueo temporal.
5. Usa **Olvidé mi contraseña**. Para la demostración local, activa `SIMULATE_EMAIL=true`; el código aparece con el texto **Envío de correo simulado**. Define una contraseña nueva y demuestra el uso único del token.
6. Vuelve a entrar como administrador y abre **Reportes y auditoría**. Selecciona fechas, pulsa **Generar reporte**, muestra la vista previa y descarga el PDF. Revisa el gráfico y el registro de accesos.
7. Reduce el ancho del navegador para enseñar el menú y las tarjetas en móvil.
8. Para demostrar Docker, sigue los pasos de abajo. Para Kubernetes, prepara un clúster real antes de afirmar que ya está desplegado.

## Docker

Desde la carpeta del proyecto, configura `JWT_SECRET` y `ADMIN_PASSWORD` en un archivo `.env` y ejecuta:

```powershell
docker compose up --build
```

Abre <http://localhost:8080> y comprueba los servicios con `docker compose ps`. Swagger queda en <http://localhost:8080/api/docs>. Detén los contenedores con:

```powershell
docker compose down
```

La base local de Docker queda en un volumen llamado `backend-data`.

## Kubernetes

El manifiesto está en `deploy/kubernetes/app.yaml`, pero aún tiene referencias `REEMPLAZAR` y `moda.example.com`. Para presentarlo como implementación se necesita construir y publicar las imágenes, poner los secretos en el clúster, disponer de Ingress nginx y almacenamiento, aplicar el manifiesto y mostrar los Pods/Services activos. La guía está en `deploy/kubernetes/README.md`.

## Ajustes del bloqueo

En `backend/.env` puedes cambiar los valores:

```env
LOGIN_MAX_ATTEMPTS=3
LOGIN_LOCK_MINUTES=5
```

El servicio desplegado también necesita esas variables en Render. Para mostrar el correo simulado en el sitio, agrega `SIMULATE_EMAIL=true` en las variables del servicio Render y vuelve a desplegar.

## Seguridad para la entrega

No publiques archivos `.env`, claves de Supabase, secretos JWT ni contraseñas. El backend requiere un `JWT_SECRET` de al menos 32 caracteres. Los servicios gratuitos pueden tardar en responder después de estar inactivos.

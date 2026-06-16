# CineVerse

Proyecto full stack desarrollado con **Node.js + Express** (backend) y **HTML/CSS/JavaScript** (frontend).

## Descripción

CineVerse permite a los usuarios autenticados explorar un catálogo de películas, ver detalles en modal, acceder a tráilers y filtrar por título o género. El sistema distingue entre contenido estándar y **Premium**, restringiendo el acceso al tráiler según el rol del usuario.

Los administradores pueden gestionar usuarios registrados, cambiar estados Premium y agregar nuevas películas con imagen de portada desde el panel administrativo.

## Tipos de usuario

| Rol | Credenciales de prueba | Permisos |
|-----|------------------------|----------|
| **Administrador** | `admin@movies.com` / `1234` | Acceso total: catálogo, tráilers, panel de usuarios, crear películas |
| **Premium** | `premium@gmail.com` / `1234` | Acceso a todas las películas, incluidas Premium |
| **Usuario** | `user@gmail.com` / `1234` | Acceso a películas estándar; las Premium muestran aviso de suscripción |

> Los usuarios registrados desde la app obtienen rol `user` por defecto. El administrador puede promoverlos a Premium desde el panel.

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior
- npm

## Instalación

```bash
git clone <url-del-repositorio>
cd PW3
npm install
```

## Configuración

Crear o verificar el archivo `.env` en la raíz del proyecto:

```env
PORT=3000
HTTPS_PORT=3443
JWT_SECRET=tu_clave_secreta
```

## Ejecución

Aquí tienes los comandos exactos indicando la carpeta en la que debes estar antes de ejecutar.

### Backend (API) — carpeta: `backend/src`

Abrir una terminal y ejecutar:

```bash
cd backend/src
npm install        # (solo la primera vez)
npm run dev        # desarrollo (con nodemon)
# o para producción:
npm start
```

Servidor HTTP: `http://localhost:3000`

### Frontend — opción A: usar script del backend (carpeta: `backend/src`)

Si prefieres que el backend sirva la carpeta `frontend` con el script ya definido:

```bash
cd backend/src
npm run frontend
```

Interfaz web: `http://localhost:8080/html/auth-login.html`

### Frontend — opción B: servir directamente desde la carpeta `frontend`

Si quieres servir el frontend sin usar el script del backend, abre otra terminal y ejecuta una de estas opciones:

```bash
# Desde la carpeta del frontend con Python:
cd frontend
python -m http.server 8080

# O usando npx http-server desde la raíz del proyecto:
npx http-server frontend -p 8080 --silent -c-1
```

Interfaz web: `http://localhost:8080/html/auth-login.html`

## Estructura del proyecto

```
PW3/
├── src/                    # Backend
│   ├── controllers/        # Lógica de auth, usuarios y películas
│   ├── routes/             # Rutas REST
│   ├── middleware/         # JWT, RBAC, subida de imágenes
│   ├── data/               # Persistencia JSON (users.json, movies.json)
│   ├── utils/              # Sanitización DOMPurify
│   ├── app.js              # Configuración Express
│   └── server.js           # Arranque del servidor
├── frontend/
│   ├── html/               # Páginas de la aplicación
│   ├── css/                # Estilos
│   ├── js/                 # Lógica del cliente
│   └── images/             # Portadas de películas
├── .env                    # Variables de entorno
└── package.json
```

## API principal

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/api/autenticacion/login` | Público | Iniciar sesión |
| POST | `/api/autenticacion/register` | Público | Registrar usuario |
| GET | `/PelisHD` | Autenticado | Listar películas |
| GET | `/PelisHD/:id` | Autenticado | Detalle (valida Premium) |
| POST | `/PelisHD` | Admin | Crear película |
| GET | `/api/usuarios` | Admin | Listar usuarios |
| PATCH | `/api/usuarios/:id/rol` | Admin | Cambiar rol user/premium |
| DELETE | `/api/usuarios/:id` | Admin | Eliminar usuario |


## Funcionalidades

- Autenticación JWT con expiración de 1 hora
- RBAC con roles admin, premium y user
- Sanitización de entradas (DOMPurify) y validación con express-validator
- Rate limiting (200 peticiones / 15 min)
- Logs HTTP en `src/logg.log`
- Sistema Premium (frontend + backend)
- Modal de películas con validación de acceso
- Panel admin: usuarios y creación de películas con upload de imagen
- Persistencia en archivos JSON

## Páginas del frontend

| Página | Descripción |
|--------|-------------|
| `auth-login.html` | Inicio de sesión |
| `auth-register.html` | Registro |
| `home.html` | Catálogo principal |
| `movie-view.html` | Detalle y tráiler |
| `admin-users.html` | Gestión de usuarios (admin) |
| `add-movie.html` | Crear película (admin) |

## Notas de seguridad

- Las contraseñas se almacenan en texto plano con fines educativos. En producción se recomienda usar bcrypt.
- Cambiar `JWT_SECRET` en `.env` antes de desplegar.
- El token se guarda en `localStorage` o `sessionStorage` según la opción "Recuérdame".

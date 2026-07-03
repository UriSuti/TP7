# Instagram Cats — Backend (API REST)

API REST construida con **Node.js**, **Express** y **PostgreSQL** que reemplaza los mocks del frontend del clon de Instagram, agregando registro, login con JWT, y gestión de perfil y publicaciones.

## Arquitectura por capas

El servidor está organizado en capas con responsabilidades estrictamente separadas:

```
/src
  ├── /config        --> Conexión a PostgreSQL (Pool de pg) usando variables de entorno.
  ├── /controllers   --> Lógica de negocio: leen req, llaman a los services, arman res.
  ├── /middlewares   --> Autenticación JWT y validación de datos de entrada.
  ├── /routes        --> Definición de endpoints, asociados a middlewares y controllers.
  ├── /services      --> Acceso a datos puro (consultas SQL), sin conocer req/res.
  └── app.js         --> Inicialización de Express, CORS y montaje de routers.
index.js             --> Punto de entrada: carga .env y levanta el servidor.
```

Flujo de una petición: `routes` recibe la petición → aplica los `middlewares` correspondientes (auth y/o validación) → delega en el `controller` → el `controller` llama al `service` → el `service` ejecuta la query en PostgreSQL y devuelve datos planos → el `controller` responde con el status HTTP y el JSON correspondiente.

## Base de datos (PostgreSQL)

El dump completo de la base de datos (generado con `pg_dump`) está en [`database/dump-tp9-202606290836.sql`](database/dump-tp9-202606290836.sql).

### Tabla `usuarios`

| Columna | Tipo | Restricciones |
|---|---|---|
| id | SERIAL | Primary Key |
| nombre_usuario | VARCHAR(50) | Único, No Nulo |
| nombre_completo | VARCHAR(100) | No Nulo |
| email | VARCHAR(100) | Único, No Nulo |
| password | VARCHAR(255) | No Nulo, hasheado con bcrypt |
| foto_perfil | VARCHAR(255) | Opcional |
| biografia | TEXT | Opcional |

### Tabla `publicaciones`

| Columna | Tipo | Restricciones |
|---|---|---|
| id | SERIAL | Primary Key |
| usuario_id | INT | Foreign Key -> usuarios(id), ON DELETE CASCADE |
| url_imagen | VARCHAR(255) | No Nulo |
| descripcion | TEXT | Opcional |
| likes | INT | Default 0 |
| fecha_creacion | TIMESTAMP | Default CURRENT_TIMESTAMP |

Relación: un usuario tiene muchas publicaciones (`usuarios 1 --- N publicaciones`), vinculadas por `usuario_id`.

## Variables de entorno

Ver `.env.example`. Copiarlo a `.env` y completar con los datos reales:

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=instagram_cats
JWT_SECRET=cambiar_este_secreto_por_uno_seguro
JWT_EXPIRES_IN=2h
```

## Instalación y ejecución

```bash
npm install
cp .env.example .env   # completar credenciales reales
npm run dev             # con nodemon
# o
npm start
```

## Endpoints

### Rutas públicas

#### `POST /api/auth/register`
Registra una nueva cuenta. Valida que `email` y `nombre_usuario` no existan previamente y encripta la contraseña con `bcryptjs` antes de guardarla.

Request body:
```json
{
  "nombre_usuario": "gato_programador",
  "nombre_completo": "Juan Pérez",
  "email": "juan@mail.com",
  "password": "supersegura123"
}
```

Response `201 Created`:
```json
{
  "usuario": {
    "id": 1,
    "nombre_usuario": "gato_programador",
    "nombre_completo": "Juan Pérez",
    "email": "juan@mail.com",
    "foto_perfil": null,
    "biografia": null
  }
}
```

Errores: `400` (campos faltantes, email inválido, o email/nickname duplicado).

#### `POST /api/auth/login`
Valida credenciales y devuelve un JWT.

Request body:
```json
{
  "email": "juan@mail.com",
  "password": "supersegura123"
}
```

Response `200 OK`:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "nombre_usuario": "gato_programador",
    "nombre_completo": "Juan Pérez",
    "email": "juan@mail.com",
    "foto_perfil": null
  }
}
```

Errores: `401` (credenciales inválidas).

#### `GET /api/publicaciones`
Devuelve todas las publicaciones (feed global), ordenadas por fecha descendente, con datos básicos del autor.

Response `200 OK`:
```json
{
  "publicaciones": [
    {
      "id": 5,
      "url_imagen": "https://cataas.com/cat/abc123",
      "descripcion": "Mi gato durmiendo",
      "likes": 12,
      "fecha_creacion": "2026-07-01T14:32:00.000Z",
      "usuario_id": 1,
      "nombre_usuario": "gato_programador",
      "foto_perfil": null
    }
  ]
}
```

### Rutas protegidas

Requieren el header `Authorization: Bearer <token>`. Si falta o el token es inválido/expirado, responden `401 Unauthorized`.

#### `GET /api/usuarios/perfil`
Devuelve el perfil del usuario autenticado (según el `id` del token) junto con sus publicaciones.

Response `200 OK`:
```json
{
  "usuario": {
    "id": 1,
    "nombre_usuario": "gato_programador",
    "nombre_completo": "Juan Pérez",
    "email": "juan@mail.com",
    "foto_perfil": null,
    "biografia": "Amante de los gatos",
    "publicaciones": [ ],
    "cantidad_publicaciones": 0
  }
}
```

#### `PUT /api/usuarios/perfil`
Permite editar `nombre_completo`, `biografia` y/o `foto_perfil` del usuario autenticado. Todos los campos son opcionales; solo se actualizan los enviados.

Request body:
```json
{
  "biografia": "Nueva bio",
  "foto_perfil": "https://cataas.com/cat/xyz"
}
```

Response `200 OK`: usuario actualizado, mismo formato que el `GET`.

#### `POST /api/publicaciones`
Crea una publicación asignada automáticamente al `id` del usuario autenticado (extraído del token, nunca del body).

Request body:
```json
{
  "url_imagen": "https://cataas.com/cat/abc123",
  "descripcion": "Mi gato durmiendo"
}
```

Response `201 Created`:
```json
{
  "publicacion": {
    "id": 5,
    "usuario_id": 1,
    "url_imagen": "https://cataas.com/cat/abc123",
    "descripcion": "Mi gato durmiendo",
    "likes": 0,
    "fecha_creacion": "2026-07-03T10:00:00.000Z"
  }
}
```

Errores: `400` (falta `url_imagen`), `401` (sin token válido).

## Middleware de autenticación JWT

`src/middlewares/authMiddleware.js` intercepta las rutas protegidas:

1. Lee el header `Authorization`.
2. Verifica que tenga el formato `Bearer <token>`; si no, responde `401`.
3. Verifica la firma y expiración del token con `jwt.verify(token, JWT_SECRET)`.
4. Si es válido, adjunta el payload decodificado en `req.user` y continúa (`next()`).
5. Si es inválido o expiró, responde `401 Unauthorized` sin llegar al controller.

**Payload del token** (generado en el login, expira según `JWT_EXPIRES_IN`, por defecto 2h):

```json
{
  "id": 1,
  "nombre_usuario": "gato_programador",
  "email": "juan@mail.com"
}
```

Se guardan solo datos no sensibles (nunca la contraseña) y suficientes para identificar al usuario en `req.user.id` sin volver a consultar la base de datos en cada request.

## Checklist

- [x] Servidor Express corriendo sin errores.
- [x] Arquitectura separada en `/routes`, `/middlewares`, `/controllers`, `/services`, `/config`.
- [x] Emisión de JWT tras login exitoso.
- [x] Middleware de autenticación protegiendo `/api/usuarios/perfil` y `POST /api/publicaciones`.
- [x] Endpoint de perfil dinámico según el token.
- [x] Variables de entorno vía `.env` (con `.env.example` versionado).

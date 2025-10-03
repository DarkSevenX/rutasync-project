# Sistema de Gestión de Flotas - Fase Inicial

Sistema de gestión de flotas de vehículos en tiempo real con Node.js, Express, Socket.IO, React y Supabase.

## Características Implementadas

### Backend
- Servidor Express.js con Socket.IO para comunicación en tiempo real
- Autenticación JWT (registro e inicio de sesión)
- Base de datos PostgreSQL con Supabase
- Middleware de autenticación para conexiones de Socket.IO
- Canal de chat público con persistencia de mensajes
- Soporte para múltiples roles: admin, supervisor, conductor

### Frontend
- Interfaz React con TypeScript
- Componentes de Login y Registro
- Chat en tiempo real con Socket.IO
- Gestión de estado con Context API
- Diseño responsivo con Tailwind CSS

## Estructura del Proyecto

```
project/
├── server/                    # Backend
│   ├── config/
│   │   └── database.ts       # Configuración de Supabase
│   ├── routes/
│   │   └── auth.ts           # Endpoints de autenticación
│   ├── socket/
│   │   ├── handlers.ts       # Manejadores de eventos Socket.IO
│   │   └── middleware.ts     # Middleware de autenticación Socket.IO
│   ├── types/
│   │   └── index.ts          # Tipos TypeScript del servidor
│   ├── utils/
│   │   └── auth.ts           # Utilidades de autenticación (JWT, bcrypt)
│   └── index.ts              # Punto de entrada del servidor
├── src/                       # Frontend
│   ├── components/
│   │   ├── Login.tsx         # Componente de inicio de sesión
│   │   ├── Register.tsx      # Componente de registro
│   │   └── Chat.tsx          # Componente de chat
│   ├── context/
│   │   └── AuthContext.tsx   # Context de autenticación
│   ├── lib/
│   │   └── socket.ts         # Configuración cliente Socket.IO
│   ├── types/
│   │   └── index.ts          # Tipos TypeScript del cliente
│   └── App.tsx               # Componente principal
└── .env                       # Variables de entorno
```

## Base de Datos

### Tablas

#### users
- `id` (uuid) - Identificador único
- `email` (text) - Email del usuario
- `password_hash` (text) - Contraseña hasheada
- `full_name` (text) - Nombre completo
- `role` (text) - Rol: 'admin', 'supervisor', 'conductor'
- `created_at` (timestamptz) - Fecha de creación
- `updated_at` (timestamptz) - Fecha de actualización

#### messages
- `id` (uuid) - Identificador único
- `user_id` (uuid) - Referencia al usuario
- `channel` (text) - Canal del mensaje
- `content` (text) - Contenido del mensaje
- `created_at` (timestamptz) - Fecha de creación

### Seguridad RLS (Row Level Security)
- Políticas habilitadas en todas las tablas
- Los usuarios solo pueden ver su propio perfil
- Los usuarios autenticados pueden leer/escribir mensajes en el canal público

## Configuración

### 1. Variables de Entorno

Las variables de Supabase ya están configuradas en `.env`:
```
VITE_SUPABASE_URL=https://xgygvuckluysvquynjhc.supabase.co
VITE_SUPABASE_ANON_KEY=<tu-anon-key>
JWT_SECRET=fleet-management-secret-key-change-in-production
PORT=3001
```

### 2. Instalación de Dependencias

```bash
npm install
```

### 3. Ejecutar el Proyecto

#### Terminal 1 - Servidor Backend
```bash
npm run server:dev
```
El servidor estará disponible en `http://localhost:3001`

#### Terminal 2 - Cliente Frontend
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:5173`

## API Endpoints

### Autenticación

#### POST /api/auth/register
Registrar un nuevo usuario

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "contraseña123",
  "full_name": "Juan Pérez",
  "role": "conductor"
}
```

**Respuesta:**
```json
{
  "success": true,
  "token": "jwt-token",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "full_name": "Juan Pérez",
    "role": "conductor"
  }
}
```

#### POST /api/auth/login
Iniciar sesión

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "contraseña123"
}
```

**Respuesta:**
```json
{
  "success": true,
  "token": "jwt-token",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "full_name": "Juan Pérez",
    "role": "conductor"
  }
}
```

#### GET /api/health
Verificar estado del servidor

**Respuesta:**
```json
{
  "status": "ok",
  "message": "Servidor funcionando correctamente"
}
```

## Eventos Socket.IO

### Cliente → Servidor

#### `send_message`
Enviar un mensaje al canal

**Payload:**
```javascript
{
  content: "Hola a todos",
  channel: "public"  // opcional, por defecto "public"
}
```

#### `get_messages`
Obtener historial de mensajes

**Payload:**
```javascript
{
  channel: "public",  // opcional, por defecto "public"
  limit: 50          // opcional, por defecto 50
}
```

#### `typing`
Notificar que el usuario está escribiendo

**Payload:**
```javascript
{
  channel: "public"  // opcional, por defecto "public"
}
```

### Servidor → Cliente

#### `connected`
Confirmación de conexión exitosa

**Payload:**
```javascript
{
  message: "Conectado al servidor",
  user: {
    id: "uuid",
    email: "usuario@example.com",
    full_name: "Juan Pérez",
    role: "conductor"
  }
}
```

#### `messages_loaded`
Historial de mensajes cargado

**Payload:**
```javascript
[
  {
    id: "uuid",
    content: "Mensaje",
    channel: "public",
    created_at: "2025-10-03T...",
    user: {
      id: "uuid",
      email: "usuario@example.com",
      full_name: "Juan Pérez",
      role: "conductor"
    }
  }
]
```

#### `new_message`
Nuevo mensaje recibido

**Payload:**
```javascript
{
  id: "uuid",
  content: "Mensaje",
  channel: "public",
  created_at: "2025-10-03T...",
  user: {
    id: "uuid",
    email: "usuario@example.com",
    full_name: "Juan Pérez",
    role: "conductor"
  }
}
```

#### `user_typing`
Usuario está escribiendo

**Payload:**
```javascript
{
  user: {
    id: "uuid",
    full_name: "Juan Pérez"
  }
}
```

#### `error`
Error en el servidor

**Payload:**
```javascript
{
  message: "Descripción del error"
}
```

## Pruebas de Conectividad

### 1. Verificar Servidor
```bash
curl http://localhost:3001/api/health
```

### 2. Registrar Usuario
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Usuario Test",
    "role": "conductor"
  }'
```

### 3. Iniciar Sesión
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 4. Probar Chat en Múltiples Navegadores
1. Abrir `http://localhost:5173` en dos navegadores diferentes
2. Registrar usuarios distintos en cada uno
3. Enviar mensajes y verificar que se reciben en tiempo real

## Roles de Usuario

### Conductor
- Puede enviar y recibir mensajes en el canal público
- Acceso básico al sistema

### Supervisor
- Mismos permisos que conductor
- Preparado para funcionalidades adicionales de supervisión

### Admin
- Control total del sistema
- Preparado para funcionalidades administrativas

## Seguridad

- Contraseñas hasheadas con bcrypt (10 rounds)
- Tokens JWT con expiración de 7 días
- Autenticación requerida para conexiones Socket.IO
- Row Level Security en base de datos
- Variables sensibles en .env (no commitear a git)

## Próximos Pasos

- [ ] Implementar tracking GPS de vehículos
- [ ] Agregar mapa en tiempo real con ubicaciones
- [ ] Sistema de alertas proactivas
- [ ] Chat privado entre usuarios
- [ ] Panel administrativo con estadísticas
- [ ] Gestión de rutas y vehículos
- [ ] Notificaciones push
- [ ] Modo oscuro
- [ ] Tests unitarios e integración

## Tecnologías

- **Backend:** Node.js, Express, Socket.IO, JWT, bcrypt
- **Frontend:** React, TypeScript, Socket.IO Client, Tailwind CSS
- **Base de datos:** PostgreSQL (Supabase)
- **Tiempo real:** Socket.IO
- **Autenticación:** JWT

## Soporte

Para problemas o preguntas, verificar:
1. Que ambos servidores (backend y frontend) estén corriendo
2. Que las variables de entorno estén configuradas correctamente
3. Que la base de datos Supabase esté accesible
4. Los logs de la consola del navegador y del servidor

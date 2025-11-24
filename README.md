# Sistema de Gestión Documental en la Nube ☁️

## 📋 Descripción del Proyecto

Sistema de gestión documental basado en microservicios desplegado en cloud computing, implementando arquitectura orientada a servicios (SOA) para pequeñas organizaciones.

### ✨ Nuevas Características
🎉 **Editor de Texto en Línea con IA Integrada**
- ✏️ Editor WYSIWYG completo
- 🤖 Asistente IA con Llama 3.2
- 📄 Exportación a PDF, Word y Print
- 📊 Estadísticas en tiempo real
- 🎨 Diseño profesional y responsive

### Objetivos Cumplidos
✅ Arquitectura de microservicios para gestión documental  
✅ Servicios de carga, almacenamiento y recuperación de documentos  
✅ Interfaz web para interacción con servicios  
✅ **Editor de texto en línea con asistente IA** ⭐ NUEVO  
✅ **Exportación a PDF, Word y print** ⭐ NUEVO  
✅ Solución lista para despliegue en plataforma cloud computing  
✅ Implementación de principios de Green-IT (contenedores ligeros, optimización de recursos)

## 🏗️ Arquitectura del Sistema

```
┌─────────────────┐
│   Web Client    │ (React + Editor) - Puerto 3004
│   ✏️ Editor     │ ← NUEVO: Editor de Texto + IA
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   API Gateway   │ (Express + Proxy) - Puerto 3000
└────────┬────────┘
         │
    ┌────┴────┬────────────┬─────────────┬──────────┐
    ▼         ▼            ▼             ▼          ▼
┌────────┐ ┌──────┐  ┌─────────┐  ┌──────────┐ ┌─────┐
│  Auth  │ │ Doc  │  │ Storage │  │    AI    │ │Mongo│
│Service │ │Service│ │ Service │  │ Service  │ │ DB  │
│ :3001  │ │ :3002 │  │  :3003  │  │  :3005   │ │27017│
└────────┘ └──────┘  └─────────┘  └──────────┘ └─────┘
                                        │
                                        ▼
                                   ┌─────────┐
                                   │ Ollama  │
                                   │ :11434  │
                                   │Llama3.2 │
                                   └─────────┘
```

## 📦 Componentes Principales

### 1. Auth Service (Puerto 3001)
- ✅ Registro de usuarios con validación
- ✅ Autenticación con JWT
- ✅ OAuth 2.0 con Google y GitHub
- ✅ Hash de contraseñas con bcrypt
- ✅ Mongoose schema con validaciones
- ✅ Express-validator para validaciones

**Endpoints:**
- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/google` - Inicio de sesión con Google
- `GET /api/auth/google/callback` - Callback de Google OAuth
- `GET /api/auth/github` - Inicio de sesión con GitHub
- `GET /api/auth/github/callback` - Callback de GitHub OAuth

### 2. Document Service (Puerto 3002)
- ✅ CRUD completo de documentos
- ✅ Paginación y búsqueda
- ✅ Filtrado por tags y estado
- ✅ Soft delete
- ✅ Índices de MongoDB para búsquedas eficientes

**Endpoints:**
- `POST /api/documents` - Crear documento
- `GET /api/documents` - Listar documentos (con paginación)
- `GET /api/documents/:id` - Obtener documento
- `PUT /api/documents/:id` - Actualizar documento
- `DELETE /api/documents/:id` - Eliminar documento (soft delete)

### 3. Storage Service (Puerto 3003)
- ✅ Upload de archivos con Multer
- ✅ Almacenamiento en filesystem
- ✅ Validación de tipos de archivo
- ✅ Límites de tamaño configurables
- ✅ Descarga y eliminación de archivos

**Endpoints:**
- `POST /api/storage/upload` - Subir archivo
- `GET /api/storage/files/:id` - Descargar archivo
- `GET /api/storage/files/:id/info` - Información del archivo
- `DELETE /api/storage/files/:id` - Eliminar archivo

### 4. API Gateway (Puerto 3000)
- ✅ Proxy a microservicios
- ✅ Middleware de autenticación JWT
- ✅ CORS habilitado
- ✅ Enrutamiento centralizado

### 5. Web Client (Puerto 3004)
- ✅ Interfaz React con TypeScript
- ✅ React Router para navegación
- ✅ Integración con API
- ✅ Páginas: Login, Dashboard, DocumentList
- ✅ **Editor de Texto WYSIWYG** ⭐ NUEVO
- ✅ **Exportación a PDF/Word** ⭐ NUEVO
- ✅ **Asistente IA integrado** ⭐ NUEVO

### 6. AI Service (Puerto 3005) ⭐ NUEVO
- ✅ Integración con Llama 3.2 (1B parámetros)
- ✅ Búsqueda semántica de documentos
- ✅ Análisis automático de documentos
- ✅ Chat conversacional con contexto
- ✅ Sugerencias inteligentes de organización
- ✅ LangChain para procesamiento de lenguaje

### 7. MongoDB (Puerto 27017)
- ✅ Base de datos NoSQL
- ✅ Persistencia en volúmenes Docker
- ✅ Schemas con validaciones

## 🚀 Instalación y Configuración

### Requisitos Previos
- Node.js 14+ 
- Docker y Docker Compose
- Git

### 1. Clonar el Repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd cloud-document-management
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus configuraciones:

```env
# MongoDB
MONGODB_URI=mongodb://mongodb:27017/document_management
MONGODB_URI_LOCAL=mongodb://localhost:27017/document_management

# JWT
JWT_SECRET=tu_secreto_super_seguro_aqui
JWT_EXPIRES_IN=24h

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,doc,docx,txt,jpg,png
```

### 3. Opción A: Despliegue con Docker (Recomendado)

```bash
# Construir y levantar todos los servicios
docker-compose up --build

# En modo detached (background)
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

### 4. Opción B: Desarrollo Local

Instalar dependencias en cada servicio:

```bash
# Auth Service
cd services/auth-service && npm install

# Document Service  
cd ../document-service && npm install

# Storage Service
cd ../storage-service && npm install

# API Gateway
cd ../../api-gateway && npm install

# Web Client
cd ../web-client && npm install
```

Iniciar servicios (en terminales separadas):

```bash
# Terminal 1 - MongoDB
mongod

# Terminal 2 - Auth Service
cd services/auth-service && npm start

# Terminal 3 - Document Service
cd services/document-service && npm start

# Terminal 4 - Storage Service
cd services/storage-service && npm start

# Terminal 5 - API Gateway
cd api-gateway && npm start

# Terminal 6 - Web Client
cd web-client && npm start
```

## 📡 Acceso a los Servicios

- **Web Client:** http://localhost:3004
- **API Gateway:** http://localhost:3000
- **Auth Service:** http://localhost:3001
- **Document Service:** http://localhost:3002
- **Storage Service:** http://localhost:3003
- **AI Service:** http://localhost:3005 ⭐ NUEVO
- **MongoDB:** mongodb://localhost:27017
- **Ollama:** http://localhost:11434 ⭐ NUEVO

## ✏️ Editor de Texto en Línea ⭐ NUEVO

### Características del Editor
- **WYSIWYG completo** con todas las funciones de edición
- **Asistente IA integrado** con Llama 3.2
- **Exportación a PDF, Word y Print**
- **Estadísticas en tiempo real** (palabras, caracteres)
- **Diseño responsive** adaptable a cualquier dispositivo

### Cómo Usar el Editor
1. Inicia sesión en el dashboard
2. Haz clic en la pestaña "✏️ Editor de Texto"
3. Escribe y formatea tu documento
4. Usa el asistente IA para búsquedas y análisis
5. Exporta a PDF, Word o imprime

### Documentación del Editor
- **Guía completa**: Ver `EDITOR_README.md`
- **Inicio rápido**: Ver `QUICKSTART.md`
- **Ejemplos de uso**: Ver `EXAMPLES.md`
- **Resumen técnico**: Ver `IMPLEMENTATION_SUMMARY.md`

### Instalación del Editor
```bash
cd web-client
npm install jspdf html2canvas
npm start
```

O usa el script automático:
```bash
bash start-editor.sh
```

## 🔐 Flujo de Autenticación

1. Usuario se registra en `/api/auth/register`
2. Sistema hashea contraseña con bcrypt
3. Usuario inicia sesión en `/api/auth/login`
4. Sistema genera token JWT válido por 24h
5. Cliente incluye token en header: `Authorization: Bearer <token>`
6. API Gateway valida token en cada request

## 📄 Flujo de Gestión de Documentos

1. Usuario sube archivo a Storage Service (`POST /api/storage/upload`)
2. Storage Service guarda archivo y retorna metadata
3. Usuario crea documento en Document Service con metadata del archivo
4. Sistema guarda referencia del documento en MongoDB
5. Usuario puede listar, buscar, actualizar o eliminar documentos

## 🧪 Pruebas con cURL

### Registro de Usuario

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test123!"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'
```

### Upload de Archivo

```bash
curl -X POST http://localhost:3000/storage/upload \
  -H "Authorization: Bearer <TOKEN>" \
  -F "file=@/ruta/al/archivo.pdf"
```

### Crear Documento

```bash
curl -X POST http://localhost:3000/documents \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi Documento",
    "description": "Descripción del documento",
    "fileName": "archivo.pdf",
    "fileSize": 12345,
    "mimeType": "application/pdf",
    "fileUrl": "/files/archivo-123456.pdf",
    "storageId": "archivo-123456.pdf",
    "tags": ["importante", "2025"]
  }'
```

## 🌱 Principios Green-IT Implementados

1. **Contenedores Ligeros:** Imágenes Alpine de Node.js
2. **Microservicios:** Escalabilidad horizontal eficiente
3. **Optimización de Recursos:** Volúmenes compartidos
4. **Gestión de Estado:** Soft delete para reducir I/O
5. **Índices de Base de Datos:** Búsquedas eficientes

## 📊 Tecnologías Utilizadas

**Backend:**
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT (jsonwebtoken)
- Bcrypt
- Multer
- Express-validator
- Passport.js (OAuth 2.0)

**Frontend:**
- React 17
- TypeScript
- React Router DOM
- Axios

**DevOps:**
- Docker
- Docker Compose
- Nginx (para web client)

## 🔐 Autenticación OAuth

El sistema soporta autenticación con:
- ✅ **Google OAuth 2.0**
- ✅ **GitHub OAuth**
- ✅ **Registro/Login local** con email y contraseña

📖 Ver [OAUTH_SETUP.md](./OAUTH_SETUP.md) para instrucciones de configuración detalladas.

## 🚀 Nuevas Funcionalidades Disponibles

Hemos documentado 10 funcionalidades que pueden agregarse al sistema:

1. 📤 Compartir Documentos
2. 📝 Versionado de Documentos
3. 🔍 Búsqueda Avanzada y Full-Text
4. 📊 Dashboard y Analíticas
5. 🏷️ Organización Mejorada (Carpetas)
6. 🔔 Sistema de Notificaciones
7. 💬 Comentarios y Anotaciones
8. 🔒 Control de Acceso Avanzado
9. 📱 Vista Previa de Documentos
10. 📦 Importación/Exportación Masiva

📖 Ver [NUEVAS_FUNCIONALIDADES.md](./NUEVAS_FUNCIONALIDADES.md) para detalles completos.

## 🔧 Próximas Mejoras

- [ ] Tests unitarios con Jest
- [ ] Tests de integración
- [ ] CI/CD con GitHub Actions
- [ ] Logging con Winston
- [ ] Monitoreo con Prometheus
- [ ] Documentación API con Swagger
- [ ] Rate limiting
- [ ] Compresión de respuestas
- [ ] Cloud storage (AWS S3, Azure Blob)
- [ ] Búsqueda full-text avanzada

## 📝 Licencia

MIT

## 👥 Autor

Tu Nombre - Proyecto FESC 2025

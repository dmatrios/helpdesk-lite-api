# Helpdesk Lite API

Backend profesional para un sistema de **Helpdesk / Ticketing**, construido con **NestJS**, siguiendo buenas prácticas de arquitectura, seguridad y validación, pensado como proyecto real para portafolio o cliente.

---

## 🚀 Stack Tecnológico

* **Node.js** + **NestJS**
* **TypeScript**
* **MySQL** (Docker)
* **Prisma ORM** (migraciones)
* **JWT Auth** + **bcrypt**
* **Swagger** (OpenAPI)

---

## 🧱 Arquitectura

Arquitectura **package by feature**, desacoplada mediante **Ports & Adapters**:

```
src/
 ├── auth/
 ├── users/
 ├── tickets/
 ├── shared/
 │    ├── auth
 │    ├── database
 │    ├── config
 │    └── http
```

Principios aplicados:

* Separación de responsabilidades
* Dominio independiente de infraestructura
* DTOs con validación estricta
* Manejo centralizado de errores
* Código preparado para escalar

---

## 🔐 Autenticación y Autorización

* Login con **email + password**
* Passwords hasheadas con **bcrypt**
* Autenticación con **JWT**
* Guards personalizados:

  * `JwtAuthGuard`
  * `RolesGuard`

### Roles soportados

* `ADMIN`
* `AGENT`
* `REQUESTER`

Control de acceso aplicado a nivel de **service**, no solo controller.

---

## 🎫 Módulo Tickets

### Estados

* `OPEN`
* `IN_PROGRESS`
* `RESOLVED`
* `CLOSED`

### Prioridades

* `LOW`
* `MEDIUM`
* `HIGH`
* `URGENT`

### Reglas de negocio

* **REQUESTER**

  * Crea tickets
  * Ve solo sus tickets

* **AGENT**

  * Ve tickets asignados
  * Puede tomar tickets
  * Cambia estado solo de tickets asignados

* **ADMIN**

  * Ve todos los tickets
  * Asigna tickets
  * Cambia estados libremente

---

## 📄 Listado profesional de tickets

Endpoint único:

```
GET /api/v1/tickets
```

Soporta:

* **Paginación** (`page`, `pageSize`)
* **Filtros** (`status`, `priority`, `assigneeId`, `requesterId`)
* **Búsqueda** (`q` en subject y description)

Respuesta:

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 57,
    "totalPages": 3
  }
}
```

Incluye información del usuario creador y del agente asignado (sin datos sensibles).

---

## 📚 Documentación (Swagger)

Disponible en:

```
GET /docs
```

* Autenticación con Bearer Token
* Endpoints agrupados por feature
* DTOs documentados

---

## ⚙️ Configuración del proyecto

### Variables de entorno

Crear un archivo `.env`:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3307/helpdesk_lite"
JWT_SECRET="CHANGE_ME"
JWT_EXPIRES_IN="7d"
```

---

## 🐳 Base de datos (Docker)

Ejecutar MySQL con Docker:

```bash
docker compose up -d
```

---

## 🗄️ Prisma

### Migraciones

```bash
npx prisma migrate dev
```

### Prisma Studio

```bash
npx prisma studio
```

---

## 👤 Usuario administrador (seed)

Para crear o resetear el ADMIN inicial:

```bash
npm run db:seed
```

Esto crea o actualiza:

```
email: admin@helpdesk.local
password: Admin1234!
role: ADMIN
```

---

## ▶️ Ejecutar en desarrollo

```bash
npm install
npm run start:dev
```

Servidor disponible en:

```
http://localhost:3001/api/v1
```

---

## ✅ Estado del proyecto

✔ Autenticación completa
✔ Gestión de usuarios con RBAC
✔ Tickets con reglas reales de negocio
✔ Listado profesional con filtros
✔ Backend listo para frontend o despliegue

---

## 📌 Notas finales

Este backend está diseñado como un **proyecto real**, no académico:

* Código claro y mantenible
* Pensado para crecer (reportes, SLA, comentarios, adjuntos)
* Ideal para portafolio Full-Stack o cliente

---

**Autor:** Daniel Maturrano

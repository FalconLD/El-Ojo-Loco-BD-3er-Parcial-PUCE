# Configuración Sentinel-Recycle

## Bases de datos

- **PostgreSQL**: Usuarios y registros de reciclaje
- **MongoDB**: Logs de auditoría (para Grafana)

## Pasos para iniciar

### 1. Crear la base de datos en PostgreSQL

```bash
# Con psql o pgAdmin:
CREATE DATABASE sentinel_recycle;
```

O desde terminal:
```bash
psql -U postgres -c "CREATE DATABASE sentinel_recycle;"
```

### 2. Configurar .env

```
MONGODB_URI=mongodb://localhost:27017/sentinel-recycle
DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/sentinel_recycle
PORT=3001
JWT_SECRET=tu-secreto-jwt
```

Ajusta `TU_PASSWORD` si tu usuario de PostgreSQL tiene otra contraseña.

### 3. Crear tablas en PostgreSQL

```bash
npm run db:init
```

**Importante:** `db:init` requiere conexión con usuario superusuario (por ejemplo `postgres`). La variable `DATABASE_URL` debe apuntar a un usuario con privilegios para crear tablas, funciones, triggers, roles y usuarios.

### 4. Iniciar servidor

```bash
npm run dev
```

Asegúrate de tener MongoDB y PostgreSQL en ejecución.

## Roles y privilegios

`db:init` ya ejecuta `roles.sql` y `setup_test_users.sql`. Los roles y usuarios de prueba se crean automáticamente.

### Pruebas de privilegios

1. Probar que `app_reader` puede SELECT pero no INSERT:

```bash
psql -U test_reader -d sentinel_recycle -f scripts/test_privileges_reader.sql
```

Debe mostrar SELECT correctos y fallo en el INSERT (`permission denied`).

2. Probar que `app_writer` puede INSERT:

```bash
psql -U test_writer -d sentinel_recycle -f scripts/test_privileges_writer.sql
```

Debe ejecutar SELECT, SP `sp_registrar_reciclaje` e INSERT directo sin errores.

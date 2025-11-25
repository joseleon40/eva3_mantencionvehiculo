# EV3 Backend – Sistema de Transporte

Backend en Node.js + Express + MySQL para gestión de usuarios, vehículos y mantenciones.

## Requisitos
- Node.js 18+
- MySQL 8+

## Instalación
```bash
cd eva3
npm install
```

## Configuración
1. Crear base de datos en MySQL ejecutando `database.sql`.
2. Copiar `.env.example` a `.env` y ajustar credenciales:
```bash
cp .env.example .env   # En Windows puedes copiar manualmente
```

## Ejecución
Modo desarrollo (con nodemon):
```bash
npm run dev
```

Modo producción/simple:
```bash
npm start
```

## Endpoints principales
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
# EV3 Backend – Sistema de Transporte

Backend en Node.js + Express + MySQL para gestionar usuarios, vehículos y registros de mantención.

Requisitos
- Node.js 16+ (recomendado 18+)
- MySQL 5.7+ / 8+

Variables de entorno
Configura un archivo `.env` con las siguientes variables mínimas (copiar `.
.env.example` y editar):

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=ev3_transport
PORT=3000
SESSION_SECRET=un_valor_largo_y_secreto
```

Pasos para ponerlo en marcha (tras clonar el repositorio)

1) Sitúate en la carpeta del proyecto e instala dependencias

```powershell
cd "C:\Users\User\Desktop\eva3"
npm install
```

2) Crear la base de datos y tablas

Ejecuta el script `database.sql` desde tu cliente MySQL o con la utilidad `mysql`:

```powershell
mysql -u root -p < .\database.sql
```

3) Configura `.env`

```powershell
copy .env.example .env
# editar .env y rellenar DB_PASSWORD y SESSION_SECRET
```

4) Ejecuta el servidor (desarrollo)

```powershell
npm run dev
```
-- desde el cliente MySQL
SOURCE path\to\eva3\database.sql;
```

En PowerShell con la utilidad `mysql` instalada:

```powershell
mysql -u root -p < .\database.sql
```

3) Configura `.env`

Copia `.env.example` a `.env` y ajusta las credenciales y `SESSION_SECRET`:

```powershell
copy .env.example .env
# editar .env con tu editor y poner DB_PASSWORD, SESSION_SECRET, etc.
```

4) Ejecuta el servidor (desarrollo)

```powershell
npm run dev
```

O en modo producción/simple:

5) Accede al frontend

Abrir en el navegador:

```
http://localhost:3000/
```



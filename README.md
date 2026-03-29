# Cronos — App de líneas de tiempo

App web para equipos pequeños que permite gestionar múltiples líneas de tiempo temáticas con eventos, fechas, links y descripciones.

---

## Stack

| Capa       | Tecnología             | Costo            |
|------------|------------------------|------------------|
| Frontend   | HTML + CSS + JS        | Netlify — gratis |
| Backend    | Node.js + Express      | Render — gratis* |
| Base datos | MongoDB Atlas          | Gratis (512 MB)  |

*El plan gratuito de Render "duerme" tras 15 min de inactividad. Plan Starter ~$7/mes evita esto.

---

## Estructura del proyecto

```
timeline-app/
├── backend/
│   ├── models/
│   │   ├── Usuario.js
│   │   ├── Tema.js
│   │   └── Evento.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── temas.js
│   │   └── eventos.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
└── README.md
```

---

## Instalación local

### 1. Clonar y preparar backend
```bash
cd backend
npm install
cp .env.example .env
# Edita .env con tus datos reales
```

### 2. Configurar .env
```
MONGODB_URI=mongodb+srv://usuario:pass@cluster.mongodb.net/timeline-app
JWT_SECRET=cadena_aleatoria_larga_aqui
PORT=3000
```

### 3. Correr en desarrollo
```bash
# Backend (desde /backend)
npm run dev

# Frontend: abre frontend/index.html en el navegador
# O usa Live Server de VS Code
```

### 4. Crear el primer usuario admin
La primera vez que abras la app, haz clic en "Crear cuenta admin" en la pantalla de login.
Este endpoint solo funciona cuando no hay ningún usuario en la base de datos.

---

## Despliegue en producción

### Paso 1 — MongoDB Atlas (base de datos, gratis)
1. Crea cuenta en https://cloud.mongodb.com
2. Crea un cluster gratuito (M0)
3. En "Database Access" crea un usuario con password
4. En "Network Access" añade `0.0.0.0/0` para permitir Render
5. Copia el Connection String (formato `mongodb+srv://...`)

### Paso 2 — Render.com (backend)
1. Crea cuenta en https://render.com
2. "New Web Service" → conecta tu repo de GitHub
3. Configuración:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free (o Starter $7/mes para no dormir)
4. En "Environment Variables" agrega:
   - `MONGODB_URI` = tu connection string de Atlas
   - `JWT_SECRET` = cadena aleatoria larga
   - `NODE_ENV` = production
   - `FRONTEND_URL` = URL de tu frontend en Netlify
5. Anota la URL de Render (ej: `https://tu-app.onrender.com`)

### Paso 3 — Netlify (frontend)
1. En `frontend/app.js` cambia la línea:
   ```js
   const API = 'https://TU-APP.onrender.com/api';
   ```
   por la URL real de Render.
2. Crea cuenta en https://netlify.com
3. Arrastra la carpeta `frontend/` al área de deploy de Netlify
4. Listo — obtienes URL tipo `https://cronos-xyz.netlify.app`

---

## Atajos de teclado

| Tecla | Acción |
|-------|--------|
| `N` | Nuevo evento en el tema actual |
| `E` | Editar evento seleccionado |
| `Del` | Eliminar evento seleccionado |
| `↑ ↓` | Navegar entre eventos |
| `T` | Nuevo tema |
| `Esc` | Cerrar modal |
| `?` | Ver atajos |

---

## API REST

### Auth
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/primer-admin` | Crear primer admin |
| GET | `/api/auth/yo` | Usuario actual |
| POST | `/api/auth/registrar` | Crear usuario (solo admin) |

### Temas
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/temas` | Listar temas |
| POST | `/api/temas` | Crear tema |
| PUT | `/api/temas/:id` | Editar tema |
| DELETE | `/api/temas/:id` | Eliminar tema |

### Eventos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/eventos?tema=ID` | Eventos de un tema |
| POST | `/api/eventos` | Crear evento |
| PUT | `/api/eventos/:id` | Editar evento |
| DELETE | `/api/eventos/:id` | Eliminar evento |

---

## Flexibilidad documental (MongoDB)

Cada evento tiene un campo `meta` de tipo libre donde puedes guardar cualquier dato extra sin cambiar el schema:

```json
{
  "titulo": "Reunión de lanzamiento",
  "fecha": "2025-03-15",
  "meta": {
    "asistentes": ["Ana", "Luis"],
    "acuerdos": "Lanzar en Q2",
    "archivos": ["acta.pdf"]
  }
}
```

---

## Costos estimados mensuales

| Servicio | Plan | Costo |
|----------|------|-------|
| MongoDB Atlas | M0 Free | $0 |
| Render | Free (duerme) | $0 |
| Render | Starter (siempre activo) | ~$7 |
| Netlify | Free | $0 |
| **Total mínimo** | | **$0** |
| **Total recomendado** | | **~$7** |

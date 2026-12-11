# 🌱 AgroSmart Curumaní — Panel Web

**Panel técnico y administrativo para la vigilancia fitosanitaria y la gestión de información agrícola de productores de cacao y plátano en Curumaní, Cesar, Colombia.**

AgroSmart Web es el componente web de la iniciativa AgroSmart Curumaní. Está orientado al personal técnico y administrativo que necesita consultar reportes de campo, revisar información fitosanitaria, gestionar catálogos y visualizar indicadores territoriales para apoyar el seguimiento de los cultivos.

El proyecto integra una interfaz web en React con una API REST desarrollada en Node.js y Express. Su diseño contempla la comunicación con la aplicación móvil AgroSmart mediante recursos centralizados bajo la API `/api/v1`.

> **Estado del proyecto:** prototipo académico en desarrollo. El servidor actual utiliza datos iniciales de demostración almacenados en memoria; por tanto, los cambios no constituyen persistencia de producción y pueden perderse al reiniciar el proceso. Los umbrales, datos de ejemplo y recomendaciones deben validarse con personal agrónomo antes de utilizarlos en decisiones de campo.

---

## 🎯 Propósito

Facilitar el seguimiento técnico y administrativo de la información agrícola recopilada en Curumaní, centralizando en un solo panel la consulta de casos fitosanitarios, el monitoreo agroclimático, la gestión de contenidos técnicos y la administración de usuarios.

## ✨ Módulos principales

El panel organiza sus funcionalidades en las siguientes áreas:

| Módulo | Descripción |
| --- | --- |
| **Tablero de vigilancia** | Resumen de indicadores y seguimiento fitosanitario. |
| **Mapa de casos** | Visualización territorial de reportes por vereda, sin exponer datos personales. |
| **Clima y riesgo** | Consulta de variables agroclimáticas y evaluación de riesgo mediante umbrales configurables. |
| **Reportes de casos** | Revisión y validación técnica de diagnósticos enviados desde la aplicación móvil. |
| **Catálogo de dosis** | Administración de información de productos, dosis, fuentes y vigencias. |
| **Enfermedades** | Gestión de fichas técnicas, síntomas y recomendaciones versionadas para cacao y plátano. |
| **Veredas y contactos** | Directorio territorial y contactos de apoyo técnico. |
| **Dataset** | Revisión y etiquetado de imágenes autorizadas para uso en entrenamiento o evaluación. |
| **Usuarios** | Consulta y administración de productores y personal autorizado. |
| **Umbrales climáticos** | Configuración de parámetros utilizados para generar alertas de riesgo. |

El acceso a las rutas del panel está protegido por autenticación y roles de usuario (técnico y administrador).

## 🧰 Tecnologías

| Área | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript |
| Herramienta de desarrollo | Vite 8 |
| Estilos | Tailwind CSS 4, CSS |
| Iconografía | Lucide React |
| Mapas | Leaflet |
| Gráficas | Chart.js |
| Cliente HTTP | Axios |
| Backend | Node.js, Express 4, TypeScript |
| Autenticación | Tokens de acceso y renovación, control por roles |
| Validación y pruebas | TypeScript, Vitest |
| Gestor de paquetes | Bun (lockfile incluido), npm compatible |
| Ejecución TypeScript | tsx |

## 🏗️ Arquitectura del proyecto

La solución está organizada en dos áreas principales: interfaz web y servidor/API.

```text
agrosmart-web/
├── server.ts                 # Servidor Express y API REST
├── server/
│   └── data.ts               # Datos iniciales y reglas de demostración
├── src/
│   ├── api/                  # Cliente HTTP y recursos de API
│   ├── assets/images/        # Recursos gráficos
│   ├── components/           # Componentes reutilizables
│   ├── router/               # Rutas y permisos
│   ├── stores/               # Contextos y estado compartido
│   ├── styles/               # Variables y estilos
│   ├── types/                # Tipos y contratos de API
│   ├── utils/                # Utilidades y formateadores
│   ├── views/                # Vistas de cada módulo
│   ├── __tests__/            # Pruebas automatizadas
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Flujo general

1. El usuario inicia sesión desde la interfaz React.
2. El cliente Axios consume los recursos de la API bajo `/api/v1`.
3. El servidor Express valida los tokens y los permisos correspondientes.
4. Los módulos consultan o actualizan la información disponible en el servidor.
5. Los datos técnicos centralizados pueden ser consumidos por los clientes que integren el contrato de la API.

## 🚀 Requisitos

- Node.js en una versión compatible con las dependencias del proyecto.
- Bun (recomendado, el repositorio incluye `bun.lock`) o npm.
- Git.
- Navegador web moderno.

## ⚙️ Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone https://github.com/said-codes/agrosmart-web.git
cd agrosmart-web
```

### 2. Instalar dependencias

Con Bun:

```bash
bun install
```

O con npm:

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

Variables documentadas en el proyecto:

| Variable | Uso |
| --- | --- |
| `GEMINI_API_KEY` | Clave para las operaciones que integren Gemini. |
| `APP_URL` | URL pública de despliegue de la aplicación. |

En desarrollo local, configura los valores que correspondan a los servicios que vayas a utilizar. No publiques claves, tokens ni archivos `.env` en Git.

El servidor también admite `PORT` para definir el puerto HTTP y `JWT_SECRET` para configurar el secreto de firma de tokens. En un despliegue real, define un secreto robusto y persistente; no dependas del secreto aleatorio generado al iniciar el servidor.

### 4. Iniciar el entorno de desarrollo

```bash
# Bun
bun run dev

# npm
npm run dev
```

El servidor inicia por defecto en:

```text
http://localhost:3000
```

Durante el desarrollo, Express sirve la API y utiliza el middleware de Vite para entregar la aplicación frontend.

### 5. Compilar para producción

```bash
# Bun
bun run build

# npm
npm run build
```

Para previsualizar el resultado compilado:

```bash
bun run preview
# o
npm run preview
```

El script `start` ejecuta el servidor Node. Para servir el frontend en modo producción, primero debe existir la carpeta `dist` generada por el proceso de build y deben estar configuradas las variables de entorno del despliegue.

## 🧪 Calidad y pruebas

Ejecutar las pruebas automatizadas:

```bash
bun run test
# o
npm run test
```

Verificar los tipos de TypeScript:

```bash
bun run lint
# o
npm run lint
```

El comando `lint` ejecuta la comprobación de tipos con TypeScript; no corresponde a un linter de estilo.

## 🔌 API REST

El backend expone sus recursos bajo el prefijo:

```text
/api/v1
```

Entre los recursos implementados se encuentran:

- Autenticación y renovación de sesión (`/auth`).
- Reportes y revisión de casos.
- Catálogos de dosis y enfermedades.
- Veredas y contactos técnicos.
- Dataset y etiquetado de imágenes autorizadas.
- Gestión de usuarios.
- Umbrales climáticos.

Las rutas protegidas requieren un token de acceso Bearer. Las operaciones administrativas verifican el rol correspondiente.

La definición detallada de los contratos y tipos compartidos se encuentra en `src/types/api.ts`; la implementación de los endpoints está en `server.ts`.

## 🔐 Seguridad, privacidad y limitaciones

- No almacenes secretos ni credenciales en el repositorio.
- Configura `JWT_SECRET` con un valor seguro y estable en producción.
- El estado actual del servidor se mantiene en memoria y utiliza datos semilla; todavía no representa una base de datos persistente.
- Los registros del dataset deben contar con autorización explícita para su uso. La exportación contempla únicamente imágenes autorizadas y etiquetadas.
- La información de ubicación y los reportes deben manejarse respetando la privacidad de los productores.
- Los datos climáticos, umbrales y recomendaciones iniciales son de demostración y requieren validación técnica.
- El panel es una herramienta de apoyo; no reemplaza el diagnóstico en campo ni el criterio de un profesional agrónomo.

## 🗺️ Enfoque territorial

AgroSmart está concebido para apoyar procesos agrícolas en Curumaní, Cesar, con énfasis inicial en los cultivos de cacao y plátano y en la consulta de información organizada por veredas.

## 🛣️ Próximas etapas

- Incorporar almacenamiento persistente para usuarios, reportes, catálogos y configuración.
- Consolidar la integración y sincronización con la aplicación móvil.
- Validar los umbrales agroclimáticos con fuentes confiables y acompañamiento agronómico.
- Fortalecer las pruebas de integración y seguridad de la API.
- Preparar el despliegue productivo con gestión segura de secretos, monitoreo y respaldos.
- Validar la experiencia del panel con personal técnico y usuarios del territorio.

## 👨‍💻 Autor

**Said Valencia Castrillo**  
Desarrollo de software · AgroSmart Curumaní

- GitHub: [@said-codes](https://github.com/said-codes)
- Aplicación móvil: [agrosmart-movil](https://github.com/said-codes/agrosmart-movil)
- Panel web: [agrosmart-web](https://github.com/said-codes/agrosmart-web)

---

**AgroSmart Curumaní** — información agrícola conectada para fortalecer el trabajo en el campo. 🌾

# ECL API

Servicio backend de EmergenciasChile para autenticar usuarios, administrar perfiles y publicar mapas colaborativos con archivos adjuntos. Está construido sobre Node.js 18, Express y MongoDB con Mongoose, incorpora JWT y logs estructurados con Pino, y expone rutas REST bajo `/api/auth`, `/api/users` y `/api/maps`.

## Requisitos rápidos

- Node.js 18+, npm 8+
- MongoDB 5+ accesible mediante `MONGO_URI`
- Variables de entorno definidas (ver snippet)

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://user:pass@localhost:27017/emergenciaschile
JWT_SECRET=super-secret
EMAIL_FROM=noreply@emergenciaschile.com
CLAVE_CORREO=app-password
EMAIL_SERVICE=gmail
ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201
UPLOADS_DIR=uploads
LOG_LEVEL=debug
LOG_PRETTY=true
LOG_HTTP=true
```

## Flujo de desarrollo

1. Instala dependencias con `npm install`.
2. Crea el archivo `.env` basado en el bloque anterior.
3. Ejecuta la API con `node server.js` (o configura tu gestor de procesos preferido).

Pruebas unitarias y de integración: `npm test`, `npm run test:coverage`, `npm run test:coverage:threshold`.

## Contenedores

El proyecto incluye `docker-compose.yml` con dos servicios (MongoDB y API) y un `Dockerfile` multi-stage. Usa `docker compose up -d` para levantar ambos y consulta la guía Docker para detalles de puertos, volúmenes y escenarios avanzados.

## Documentación

- Guía completa de arquitectura, endpoints y flujos: [../docs-ecl-api/README.md](https://gitlab.com/dci-project/tis-dci/proyectos/2025-2s/emergenciaschile/ecl-doc/-/blob/main/docs-ecl-api/README.md)
- Manual actualizado de contenedores y despliegue: [../docs-ecl-api/README-Docker.md](https://gitlab.com/dci-project/tis-dci/proyectos/2025-2s/emergenciaschile/ecl-doc/-/blob/main/docs-ecl-api/README-Docker.md)

Ambos documentos concentran la información extensa (diagramas, troubleshooting y lineamientos operativos); este README solo resume el uso básico dentro del repositorio `ecl-api`.

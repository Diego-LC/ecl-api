# Configuración Docker - ECL-API

Esta configuración permite ejecutar la API de EmergenciasChile con diferentes opciones de despliegue de MongoDB.

## Arquitectura

### API conectada a MongoDB independiente

- **Servicio API**: Aplicación Node.js en puerto 3000
- **MongoDB externo**: Se conecta a contenedor MongoDB independiente
- **Red compartida**: Usa red existente del contenedor MongoDB

## Archivos de configuración

### docker-compose.yml

- Define únicamente el servicio API
- Se conecta a MongoDB independiente
- Usa red externa existente

### .env

- Credenciales de MongoDB
- Configuración de la aplicación
- MONGO_URI debe apuntar al contenedor MongoDB independiente

## Uso

### Caso de uso: API conectada a MongoDB independiente

#### Prerrequisitos

1. MongoDB debe estar ejecutándose en un contenedor independiente
2. El contenedor MongoDB debe estar en la misma red o accesible desde la API
3. Las credenciales deben coincidir entre ambos servicios

#### Iniciar la API

```bash
docker-compose up -d
```

#### Ver logs de la API

```bash
docker-compose logs -f api
```

#### Detener la API

```bash
docker-compose down
```

## Conexión entre servicios

### Con MongoDB independiente

- La API se conecta usando el nombre del contenedor MongoDB: `emergenciaschile-mongodb:27017`
- El contenedor MongoDB debe estar en la misma red o ser accesible desde la API
- Configurar MONGO_URI en .env apuntando al contenedor MongoDB independiente

### Variables de entorno importantes

- `MONGO_URI`: Cadena de conexión a MongoDB (debe apuntar al contenedor correcto)
- `JWT_SECRET`: Clave para tokens JWT
- `PORT`: Puerto de la aplicación (3000)
- `LOG_LEVEL`: Nivel de log (`info` en prod, `debug` en desarrollo), otros posibles: `error`, `warn`, `trace`
- `LOG_PRETTY`: `true` para ver logs legibles en local (usa `pino-pretty`)
- `LOG_DESTINATION`: Ruta de archivo si quieres enviar logs a disco (vacío para consola)
- `LOG_HTTP`: Activa/desactiva el auto-logging de solicitudes HTTP (`true` por defecto)

### Configuración de MONGO_URI para diferentes escenarios

```bash
# MongoDB incluido en el mismo docker-compose
MONGO_URI=mongodb://emergencias_user:emergencias_pass@mongodb:27017/emergenciaschile

# MongoDB en contenedor independiente
MONGO_URI=mongodb://emergencias_user:emergencias_pass@emergenciaschile-mongodb:27017/emergenciaschile

# MongoDB en localhost (desarrollo local)
MONGO_URI=mongodb://emergencias_user:emergencias_pass@localhost:27017/emergenciaschile
```

## Solución de problemas

### La API no se conecta a MongoDB

1. Verificar que MongoDB esté ejecutándose: `docker-compose ps`
2. Revisar logs de la API: `docker-compose logs api`
3. Verificar que MONGO_URI en .env apunte al contenedor correcto
4. Verificar que las credenciales coincidan entre API y MongoDB

### Error de conexión: "MongoNetworkError"

- Verificar que el nombre del contenedor MongoDB sea correcto en MONGO_URI
- Asegurar que ambos contenedores estén en la misma red Docker
- Verificar que MongoDB esté aceptando conexiones en el puerto correcto

### Puerto ocupado

Cambiar el puerto en .env:

```env
PORT=3001
```

### Datos no persisten (solo aplica con MongoDB incluido)

El volumen `mongodb_data` mantiene los datos entre reinicios de contenedores.

### Configuración de red para MongoDB independiente

Si tienes problemas de conexión de red:

```bash
# Ver redes disponibles
docker network ls

# Inspeccionar la red del contenedor MongoDB
docker network inspect emergenciaschile-network

# Conectar la API a la misma red si es necesario
docker network connect emergenciaschile-network nombre-contenedor-api
```

# Etapa de construcción
FROM node:18-alpine as build-stage

# Establece el directorio de trabajo en /app
WORKDIR /app

# Copia los archivos de la aplicación
COPY package*.json ./
COPY . .

# Instala las dependencias
RUN npm install

# Compila tu aplicación (si es necesario)
# RUN npm run build

# Etapa de producción
FROM node:18-alpine

# Establece el directorio de trabajo en /app
WORKDIR /app

# Copia los archivos necesarios desde la etapa de construcción
COPY --from=build-stage /app .

# Expone el puerto en el que corre tu API
EXPOSE 3000

# Comando para ejecutar tu aplicación de Express.js
CMD ["node", "server.js"]  

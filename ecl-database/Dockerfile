# Usar la imagen oficial de MongoDB
FROM mongo:7.0

# Establecer el directorio de trabajo
WORKDIR /data

# Copiar scripts de inicialización si los hay
COPY init-mongo.js /docker-entrypoint-initdb.d/

# Exponer el puerto por defecto de MongoDB
EXPOSE 27017

# Comando por defecto
CMD ["mongod"]
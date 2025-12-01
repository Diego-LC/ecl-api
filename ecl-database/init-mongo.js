// Script de inicialización de MongoDB para emergenciaschile
// Obtener variables de entorno
var mongoAppUsername = process.env.MONGO_APP_USERNAME || 'emergencias_user';
var mongoAppPassword = process.env.MONGO_APP_PASSWORD || 'emergencias_pass';

db = db.getSiblingDB(process.env.MONGO_INITDB_DATABASE || 'emergenciaschile');

// Crear usuario de aplicación
db.createUser({
  user: mongoAppUsername,
  pwd: mongoAppPassword,
  roles: [
    {
      role: 'readWrite',
      db: 'emergenciaschile'
    }
  ]
});

// Crear colecciones iniciales si no existen
db.createCollection('users');
db.createCollection('emergency_points');
db.createCollection('reports');

// Crear índices para optimizar consultas
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "createdAt": 1 });

db.emergency_points.createIndex({ "location": "2dsphere" });
db.emergency_points.createIndex({ "type": 1 });
db.emergency_points.createIndex({ "status": 1 });
db.emergency_points.createIndex({ "createdAt": 1 });

db.reports.createIndex({ "user_id": 1 });
db.reports.createIndex({ "point_id": 1 });
db.reports.createIndex({ "createdAt": 1 });

// Insertar datos de prueba si la colección está vacía
if (db.users.countDocuments() === 0) {
  db.users.insertMany([
    {
      name: "Administrador",
      email: "admin@emergenciaschile.cl",
      role: "admin",
      createdAt: new Date(),
      active: true
    },
    {
      name: "Usuario Voluntario",
      email: "voluntario@emergenciaschile.cl",
      role: "voluntario",
      createdAt: new Date(),
      active: true
    }
  ]);
}

print('Base de datos emergenciaschile inicializada correctamente');
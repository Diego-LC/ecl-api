// Configuración de servicio de correo electrónico

// Email del remitente
const EMAIL_FROM = process.env.EMAIL_FROM || 's.lefiqueo01@ufromail.cl';

// Servicio de email (Gmail por defecto)
const EMAIL_SERVICE = process.env.EMAIL_SERVICE || 'gmail';

// URL base del servidor (para enlaces en emails)
const BASE_URL = process.env.BASE_URL || 'http://200.13.4.195';

module.exports = {
    EMAIL_FROM,
    EMAIL_SERVICE,
    BASE_URL
};
const nodemailer = require('nodemailer');
const { EMAIL_FROM, EMAIL_SERVICE, BASE_URL } = require('../config/email');
const logger = require('../utils/logger');

/**
 * Servicio de correo electrónico para enviar notificaciones
 */
class EmailService {
    /**
     * Crea el transportador de nodemailer
     * @private
     */
    static createTransporter() {
        return nodemailer.createTransport({
            service: EMAIL_SERVICE,
            auth: {
                user: EMAIL_FROM,
                pass: process.env.CLAVE_CORREO
            }
        });
    }

    /**
     * Envía email de recuperación de contraseña
     * @param {string} userEmail - Email del usuario
     * @param {string} token - Token de restablecimiento
     * @param {object} frontendInfo - Datos del frontend (origin/path/port)
     * @returns {Promise<void>}
     */
    static async sendPasswordResetEmail(userEmail, token, frontendInfo = {}) {
        const transporter = this.createTransporter();
        const resetUrl = this.buildResetUrl(token, frontendInfo);
        const safeResetUrl = resetUrl.replace(token, '[REDACTED_TOKEN]');
        logger.info({
            to: userEmail,
            resetUrl: safeResetUrl,
            frontend: frontendInfo
        }, 'Sending password reset email');
        
        const mailOptions = {
            to: userEmail,
            from: EMAIL_FROM,
            subject: 'Restablecer contraseña',
            text: `Ve al siguiente link para restablecer tu contraseña: ${resetUrl}`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Restablecimiento de contraseña</h2>
                    <p>Has solicitado restablecer tu contraseña.</p>
                    <p>Haz clic en el siguiente enlace para continuar:</p>
                    <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
                        Restablecer contraseña
                    </a>
                    <p style="margin-top: 20px; color: #666;">
                        Si no solicitaste este cambio, puedes ignorar este correo.
                    </p>
                    <p style="color: #666; font-size: 12px;">
                        Este enlace expirará en 1 hora.
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
    }

    /**
     * Construye la URL de restablecimiento usando origin/path o puerto (compatibilidad)
     * @param {string} token
     * @param {object} frontendInfo
     * @param {string} [frontendInfo.frontendOrigin] - Origin completo (scheme + host + puerto)
     * @param {string} [frontendInfo.frontendPath] - Prefijo de ruta del frontend (ej: /admin)
     * @param {string} [frontendInfo.frontendPort] - Puerto (compatibilidad dev)
     * @returns {string} URL final para restablecer contraseña
     */
    static buildResetUrl(token, { frontendOrigin, frontendPath, frontendPort } = {}) {
        // Prioridad: origin explícito (incluye puerto) -> BASE_URL (puede incluir puerto) -> puerto legado
        const origin = (frontendOrigin || BASE_URL || '').replace(/\/$/, '');

        // Normalizar path opcional
        const normalizedPath = frontendPath
            ? `/${frontendPath.replace(/^\//, '').replace(/\/$/, '')}`
            : '';

        if (origin) {
            return `${origin}${normalizedPath}/reset/${token}`;
        }

        // Compatibilidad: si no hay origin, usar BASE_URL + puerto legado
        if (frontendPort) {
            return `${BASE_URL.replace(/\/$/, '')}:${frontendPort}/reset/${token}`;
        }

        // Fallback básico
        return `${BASE_URL.replace(/\/$/, '')}/reset/${token}`;
    }
}

module.exports = EmailService;

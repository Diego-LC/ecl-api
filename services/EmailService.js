const nodemailer = require('nodemailer');
const { EMAIL_FROM, EMAIL_SERVICE, BASE_URL } = require('../config/email');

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
     * @param {string} frontendPort - Puerto del frontend
     * @returns {Promise<void>}
     */
    static async sendPasswordResetEmail(userEmail, token, frontendPort) {
        const transporter = this.createTransporter();
        
        const resetUrl = `${BASE_URL}:${frontendPort}/reset/${token}`;
        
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
}

module.exports = EmailService;
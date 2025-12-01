const ResponseBuilder = require('../utils/ResponseBuilder');

describe('ResponseBuilder helpers', () => {
    it('should build a success response with provided data', () => {
        const result = ResponseBuilder.success({ id: 1 }, 'OK', 201);

        expect(result).toMatchObject({
            success: true,
            message: 'OK',
            data: { id: 1 },
            statusCode: 201
        });
        expect(result.timestamp).toBeDefined();
    });

    it('should build an error response with details', () => {
        const errors = [{ field: 'email', message: 'Invalid' }];
        const result = ResponseBuilder.error('Failed', 400, errors);

        expect(result).toMatchObject({
            success: false,
            message: 'Failed',
            errors,
            statusCode: 400
        });
        expect(result.timestamp).toBeDefined();
    });

    it('should build specialized responses', () => {
        const user = { role: 'admin', name: 'John' };
        const cases = [
            {
                name: 'authSuccess',
                result: ResponseBuilder.authSuccess('token', user),
                expected: {
                    success: true,
                    message: 'Login successful',
                    data: { token: 'token', role: 'admin', name: 'John' },
                    statusCode: 200
                }
            },
            {
                name: 'registerSuccess',
                result: ResponseBuilder.registerSuccess(),
                expected: {
                    success: true,
                    message: 'Usuario registrado exitosamente',
                    data: null,
                    statusCode: 201
                }
            },
            {
                name: 'passwordResetEmailSent',
                result: ResponseBuilder.passwordResetEmailSent(),
                expected: { success: true, message: 'Correo de recuperacion enviado', statusCode: 200 }
            },
            {
                name: 'passwordResetSuccess',
                result: ResponseBuilder.passwordResetSuccess(),
                expected: { success: true, message: 'Se ha cambiado la contraseña', statusCode: 200 }
            },
            {
                name: 'invalidCredentials',
                result: ResponseBuilder.invalidCredentials(),
                expected: { success: false, message: 'Email o contraseña inválidos', statusCode: 401 }
            },
            {
                name: 'userNotFound',
                result: ResponseBuilder.userNotFound(),
                expected: { success: false, message: 'Usuario no encontrado', statusCode: 404 }
            },
            {
                name: 'invalidToken',
                result: ResponseBuilder.invalidToken(),
                expected: { success: false, message: 'Token inválido o ha expirado', statusCode: 401 }
            },
            {
                name: 'invalidFrontendPort',
                result: ResponseBuilder.invalidFrontendPort(),
                expected: { success: false, message: 'Puerto de frontend inválido', statusCode: 400 }
            },
            {
                name: 'userAlreadyExists',
                result: ResponseBuilder.userAlreadyExists(),
                expected: { success: false, message: 'Usuario ya existe', statusCode: 409 }
            }
        ];

        cases.forEach(({ result, expected, name }) => {
            expect(result).toEqual(expect.objectContaining(expected));
            expect(result.timestamp).toBeDefined();
        });
    });
});

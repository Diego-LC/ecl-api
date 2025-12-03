const { createCorsOptions, defaultOrigins } = require('../config/cors');

describe('CORS config', () => {
    const originalEnv = process.env.ALLOWED_ORIGINS;

    afterEach(() => {
        process.env.ALLOWED_ORIGINS = originalEnv;
    });

    it('usa los orígenes por defecto cuando no hay ALLOWED_ORIGINS', () => {
        delete process.env.ALLOWED_ORIGINS;

        const options = createCorsOptions();

        expect(options.origin).toEqual(defaultOrigins);
        expect(options.credentials).toBe(true);
        expect(options.methods).toEqual(['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']);
        expect(options.allowedHeaders).toEqual([
            'Content-Type',
            'Authorization',
            'x-frontend-port',
            'x-frontend-origin',
            'x-frontend-path'
        ]);
    });

    it('respeta ALLOWED_ORIGINS separando y limpiando valores', () => {
        process.env.ALLOWED_ORIGINS = 'https://example.com , http://localhost:3000';

        const options = createCorsOptions();

        expect(options.origin).toEqual(['https://example.com', 'http://localhost:3000']);
    });
});

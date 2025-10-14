describe('User Model', () => {
    it('debería importar el modelo User correctamente', () => {
        // Verificar que el modelo se puede importar sin errores
        const User = require('../models/User');
        expect(User).toBeDefined();
    });

    it('debería ser una función constructor válida', () => {
        const User = require('../models/User');
        expect(typeof User).toBe('function');
    });
});
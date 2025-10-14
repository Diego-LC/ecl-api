describe('User Model', () => {
    let User;

    beforeEach(() => {
        // Limpiar el cache de módulos para cada test
        delete require.cache[require.resolve('../models/User')];
        User = require('../models/User');
    });

    it('debería importar el modelo User correctamente', () => {
        // Verificar que el modelo se puede importar sin errores
        expect(User).toBeDefined();
    });

    it('debería ser una función constructor válida', () => {
        // Verificar que es una función constructor
        expect(typeof User).toBe('function');
    });

    it('debería tener el nombre correcto del modelo', () => {
        // Verificar que el modelo se registra con el nombre correcto en mongoose
        expect(User.modelName).toBe('User');
    });

    it('debería tener esquema definido', () => {
        // Verificar que el modelo tiene un esquema
        expect(User.schema).toBeDefined();
    });

    it('debería tener métodos de mongoose disponibles', () => {
        // Verificar que tiene métodos básicos de mongoose
        expect(typeof User.find).toBe('function');
        expect(typeof User.findOne).toBe('function');
        expect(typeof User.findById).toBe('function');
        expect(typeof User.create).toBe('function');
    });

    it('debería tener esquema con paths definidos', () => {
        // Verificar que el esquema tiene los campos esperados
        const schemaPaths = Object.keys(User.schema.paths);
        expect(schemaPaths).toContain('name');
        expect(schemaPaths).toContain('email');
        expect(schemaPaths).toContain('password');
        expect(schemaPaths).toContain('role');
    });

    it('debería tener timestamps habilitados', () => {
        // Verificar que timestamps están habilitados
        expect(User.schema.options.timestamps).toBe(true);
    });

    it('debería tener campo email único', () => {
        // Verificar que email tiene índice único
        const emailField = User.schema.paths.email;
        expect(emailField.options.unique).toBe(true);
    });

    it('debería tener validación de enum para role', () => {
        // Verificar que role tiene enum válido
        const roleField = User.schema.paths.role;
        expect(roleField.options.enum).toEqual(['voluntario', 'creador', 'admin']);
    });
});
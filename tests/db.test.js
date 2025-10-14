// Pruebas simplificadas para la configuración de la DB

jest.mock('mongoose', () => ({
  connect: jest.fn(),
}));

jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

const mongoose = require('mongoose');
const connectDB = require('../config/db');

describe('Database Configuration (simplified)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.MONGO_URI = 'mongodb://test-uri:27017/test-db';
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should call mongoose.connect and log success on successful connection', async () => {
    mongoose.connect.mockResolvedValueOnce();

    await connectDB();

    expect(mongoose.connect).toHaveBeenCalledWith(
      'mongodb://test-uri:27017/test-db',
      expect.objectContaining({
        useNewUrlParser: true,
        useUnifiedTopology: true,
      })
    );

    expect(console.log).toHaveBeenCalledWith('MongoDB Connected');
  });

  it('should log error and throw when mongoose.connect rejects', async () => {
    const err = new Error('Connection failed');
    mongoose.connect.mockRejectedValueOnce(err);

    await expect(connectDB()).rejects.toThrow('Connection failed');
    expect(console.error).toHaveBeenCalledWith(err.message);
  });

  // A partir de aquí, restauramos pruebas adicionales pero con defensas para evitar
  // dependencia del orden de importación y mocks globales.

  it('should pass the exact options to mongoose.connect', async () => {
    mongoose.connect.mockResolvedValueOnce();

    await connectDB();

    // Verificar las opciones exactas enviadas a mongoose.connect
    const calledOptions = mongoose.connect.mock.calls[0][1];
    expect(calledOptions).toEqual({
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  it('should use MONGO_URI environment variable when provided', async () => {
    const customUri = 'mongodb://custom-host:27017/custom-db';
    process.env.MONGO_URI = customUri;
    mongoose.connect.mockResolvedValueOnce();

    await connectDB();

    expect(mongoose.connect).toHaveBeenCalledWith(
      customUri,
      expect.any(Object)
    );
  });

  it('should throw when mongoose.connect rejects with null', async () => {
    mongoose.connect.mockRejectedValueOnce(null);

    await expect(connectDB()).rejects.toThrow();
  });

  it('should handle errors without message', async () => {
    const err = new Error();
    err.message = undefined;
    mongoose.connect.mockRejectedValueOnce(err);

    await expect(connectDB()).rejects.toThrow();
    expect(console.error).toHaveBeenCalledWith(undefined);
  });

  it('should not call process.exit on test environment when connection succeeds', async () => {
    // Spy process.exit and ensure it is not called on success
    const spyExit = jest.spyOn(process, 'exit').mockImplementation(() => {});
    mongoose.connect.mockResolvedValueOnce();

    await connectDB();

    expect(spyExit).not.toHaveBeenCalled();
    spyExit.mockRestore();
  });

  it('should throw and not call process.exit in test env when connection fails', async () => {
    // En entorno de testing connectDB lanza el error en lugar de process.exit
    const spyExit = jest.spyOn(process, 'exit').mockImplementation(() => {});
    mongoose.connect.mockRejectedValueOnce(new Error('fail'));

    await expect(connectDB()).rejects.toThrow('fail');
    expect(spyExit).not.toHaveBeenCalled();
    spyExit.mockRestore();
  });
});
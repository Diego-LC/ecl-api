const pino = require('pino');

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const options = {
  level: process.env.LOG_LEVEL || (isProd ? 'info' : 'debug'),
  base: { env: process.env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'headers.authorization',
      'headers.cookie',
    ],
    remove: true,
  },
};

let destination;

if (process.env.LOG_DESTINATION) {
  // sync: false evita bloquear el event loop al escribir en archivos
  destination = pino.destination({
    dest: process.env.LOG_DESTINATION,
    sync: false,
  });
}

// Pretty print sólo en desarrollo local salvo que se desactive explícitamente
if (!destination && !isProd && !isTest && process.env.LOG_PRETTY !== 'false') {
  options.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'yyyy-mm-dd HH:MM:ss.l Z',
      singleLine: true,
      levelFirst: true,
      ignore: 'pid,hostname',
    },
  };
}

const logger = destination ? pino(options, destination) : pino(options);

module.exports = logger;

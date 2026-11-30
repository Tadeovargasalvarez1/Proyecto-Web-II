// App Express: seguridad, logs, parseo, rutas y errores. Sin listen() para que los tests puedan importarla.
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/environment.js';
import { corsOptions } from './config/cors.js';
import routes from './routes.js';
import { openapiSpecification } from './docs/openapi.js';
import { AppError } from './utils/app-error.js';
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js';

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) => next(new AppError('Demasiadas peticiones; inténtalo más tarde', 429)),
}));
if (env.nodeEnv !== 'test') app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));

app.use('/api/docs', (req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  );
  next();
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiSpecification, { explorer: true }));
app.get('/api/openapi.json', (req, res) => res.json(openapiSpecification));
app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

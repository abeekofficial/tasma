import express, { Express } from 'express';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { applySecurityMiddleware } from './shared/middleware/security.middleware';
import { toExpressHandler, auth } from './lib/auth';
import { globalErrorHandler, notFoundHandler } from './shared/middleware/error.middleware';
import apiRouter from './routes';
import { swaggerSpec } from './config/swagger';
import { env } from './config/env';

const app: Express = express();

// Apply security middleware
applySecurityMiddleware(app);

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Mount Better Auth handler
app.all('/api/auth/*', toExpressHandler(auth));

import monitoringRouter from './modules/monitoring/monitoring.routes';
import path from 'path';

// Serve public directory for render outputs
app.use(express.static(path.join(process.cwd(), 'public')));

// Mount API routes
app.use('/api/v1', apiRouter);

// Mount top-level monitoring routes (/health, /metrics, etc.)
app.use('/', monitoringRouter);

// Apply not found handler
app.use(notFoundHandler);

// Apply global error handler
app.use(globalErrorHandler);

export { app };

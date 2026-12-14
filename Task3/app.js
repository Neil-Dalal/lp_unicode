import express from 'express';
import morgan from 'morgan';
import logger from './config/logger.js';
import authRoutes from './routes/authRoutes.js';
import auctionRoutes from './routes/auctionRoutes.js';
import notFound from './middleware/notFound.js';
import logErrors from './middleware/logErrors.js';
import errorHandler from './middleware/errorHandling.js';

//builds and exports the app without binding a port, so tests can import it and
//supertest can drive it directly. server.js owns listening.
const app = express();

// 1. HTTP Request Logger (Piped to Pino)
app.use(morgan('dev', { stream: { write: (message) => logger.info(message.trim()) } }));

// 2. Body Parser
app.use(express.json());

// 3. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/auctions', auctionRoutes);

// 4. Error Handling Stack
app.use(notFound);
app.use(logErrors);
app.use(errorHandler);

export default app;

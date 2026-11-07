import 'dotenv/config';
import express from 'express';
import connectDB from './config/config.js'; // Keep whichever file you prefer, delete the duplicate
import authRoutes from './routes/authRoutes.js';
import auctionRoutes from './routes/auctionRoutes.js';
import morgan from 'morgan';
import logger from './config/logger.js';
import notFound from './middleware/notFound.js';
import logErrors from './middleware/logErrors.js';
import errorHandler from './middleware/errorHandling.js';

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

// 5. Connect to DB first, then start listening
const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
  }
};

startServer();
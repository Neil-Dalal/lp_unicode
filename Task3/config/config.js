import mongoose from 'mongoose';
import dns from 'dns';
import logger from './logger.js';

dns.setServers(['1.1.1.1', '8.8.8.8']);

//throws on failure instead of killing the process: the caller decides what a
//failed connection means, and this can now be called from tests.
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in your .env file!');
  }

  const conn = await mongoose.connect(uri);
  logger.info(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
export { mongoose };

import mongoose from 'mongoose';
import dns from 'dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

//Task 3 has its own mongoose copy (separate node_modules from Task 2), so the Auction model
//needs its own connection to the same database - Task 2's connectDB only wakes up its own copy
const connectAuctionsDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is not defined in your .env file!');
    }

    const conn = await mongoose.connect(uri);
    console.log(`Auctions DB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectAuctionsDB;

import 'dotenv/config';
import connectDB, { mongoose } from '../config/config.js';
import bcrypt from 'bcrypt';
import User from '../models/User.js';

const email = process.argv[2];
const name = process.argv[3] || 'Admin';

if (!email) {
    console.log("Usage: npm run seed-admin <email> [name]");
    process.exit(1);
}

const seedAdmin = async () => {
    await connectDB();

    const checkUser = await User.findOne({ email });
    if (checkUser) {
        checkUser.role = 'admin';
        await checkUser.save();
        console.log(`Existing user ${email} promoted to admin`);
    } else {
        const hashedPassword = await bcrypt.hash('ChangeMe123!', 10);
        await User.create({ name: name, email: email, password: hashedPassword, role: 'admin' });
        console.log(`Admin created - ${email} with default password ChangeMe123! (change it after first login)`);
    }

    await mongoose.disconnect();
};

seedAdmin().catch((error) => {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
});

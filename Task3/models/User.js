import mongoose from 'mongoose';

//single source of truth for users: password and role live here, not in a second
//partial model. everything that needs User imports this one file.
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/.+\@.+\..+/, "Please enter a valid email address"]
        },
        password: {
            type: String,
            required: true,
            minLength: [8, "Password must be at least 8 characters long"]
        },
        role: {
            type: String,
            enum: ['buyer', 'seller', 'admin'],
            default: 'buyer'
        }
    },
    {
        timestamps: true,
        collection: 'users'
    }
);

export default mongoose.model('User', userSchema);

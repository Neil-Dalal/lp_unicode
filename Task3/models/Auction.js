import mongoose from 'mongoose';
//the seller ref points at "User" and populate resolves it on this project's mongoose registry
import User from './user.js';

const auctionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxLength: [100, "Title cannot exceed 100 characters"]
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxLength: [2000, "Description cannot exceed 2000 characters"]
        },
        category: {
            type: String,
            required: true,
            enum: {
                values: ['Electronics', 'Vehicles', 'Real Estate', 'Fashion', 'Collectibles', 'Sports', 'Art', 'Other'],
                message: "Category must be one of the allowed categories"
            }
        },
        startingPrice: {
            type: Number,
            required: true,
            min: [0, "Starting price cannot be negative"]
        },
        images: {
            type: [String],
            default: [],
            validate: {
                validator: (images) => images.length <= 5,
                message: "An auction can have at most 5 images"
            }
        },
        startTime: {
            type: Date,
            required: true
        },
        endTime: {
            type: Date,
            required: true
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

//status is never stored, it is derived from the clock every time the auction is read
auctionSchema.virtual('status').get(function () {
    const now = new Date();
    if (now < this.startTime) return 'UPCOMING';
    if (now < this.endTime) return 'ACTIVE';
    return 'ENDED';
});

export default mongoose.model('Auction', auctionSchema);

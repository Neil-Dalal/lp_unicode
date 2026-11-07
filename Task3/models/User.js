import mongoose from 'mongoose';

//populate("seller") resolves the ref "User" against THIS project's mongoose registry
//(Task 2's User model is registered on Task 2's copy, invisible from here),
//so Task 3 carries its own minimal User model reading the same users collection
const userSchema = new mongoose.Schema(
    {
        name: { type: String },
        email: { type: String }
    },
    { collection: 'users' }
);

export default mongoose.model('User', userSchema);

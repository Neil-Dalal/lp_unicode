import jwt from 'jsonwebtoken';
import User from '../models/user.js';
//old verification with new role
const verifyToken = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith('Bearer ')) {
            return res.status(401).json({ message: "Access denied. No token provided." });
        }
        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //role is loaded fresh from the db on every request so role changes hit instantly
        const checkUser = await User.findById(decoded.userId).select('name role');
        if (!checkUser) {
            return res.status(401).json({ message: "The user for this token no longer exists" });
        }

        req.user = { userId: decoded.userId, name: checkUser.name, role: checkUser.role };
        next();
    } catch (error) {
        next(error);
    }
};

export default verifyToken;

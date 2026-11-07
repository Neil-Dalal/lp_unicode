const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: `Access forbidden - requires ${roles.join(' or ')} role` });
        }
        next();
    };
};

export default authorize;

const errorHandler = (err, req, res, next) => {

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({
            message: `An account with that ${field} already exists.`
        });
    }

    //invalid token
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            message: "Invalid token. Authorization denied."
        });
    }

    //expired
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            message: "Token has expired. Please use your refresh token or log in again."
        });
    }

    // default
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    res.status(statusCode).json({
        message: err.message || "Internal Server Error",
        stack: process.env.NODE_ENV === 'production' ? null : err.stack
    });
};

export default errorHandler;

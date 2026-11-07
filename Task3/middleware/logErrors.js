import logger from '../config/logger.js';

//bad client input should not look like a server crash - marked 400 before the shared errorHandler runs
const logErrors = (err, req, res, next) => {
    if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'MulterError') {
        res.statusCode = 400;
    }
    logger.error({ err: err.message, path: req.originalUrl }, "Request failed");
    next(err);
};

export default logErrors;

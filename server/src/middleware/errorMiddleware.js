export const notFound = (req, res, next) =>{
    const error = new Error(`Route not found -${req.originalUrl}`);
    res.status(404);
    next(error);
};

export const errorHandler = (err, req, res, next)=>{
    if (err.name == 'CastError'){
        return res.status(400).json({message: 'Invalid ID format' });
    }


    if(err.code == 11000){
        return res.status(409).json({message:'Duplicate field value entered'});
    }

    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500
    res.status(statusCode).json({
        message:err.message || 'Internal Server Error',
        stack: process.env.NODE_ENV == 'production' ? undefined : err.stack,
    });
};
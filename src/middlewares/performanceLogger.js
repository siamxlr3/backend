exports.performanceLogger = (req, res, next) => {
    const start = process.hrtime();
    
    res.on('finish', () => {
        const diff = process.hrtime(start);
        const timeInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
        
        if (timeInMs > 500) {
            console.warn(`[SLOW API] ⚠️ ${req.method} ${req.originalUrl} took ${timeInMs}ms`);
        } else {
            console.log(`[API] ${req.method} ${req.originalUrl} resolved in ${timeInMs}ms`);
        }
    });

    next();
};

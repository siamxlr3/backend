const supabase = require('../config/supabase');

exports.authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, message: 'No auth token provided' });
        }

        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (error || !user) {
            return res.status(401).json({ success: false, message: 'Invalid or expired token', error });
        }

        req.user = user;
        next();
    } catch (err) {
        res.status(500).json({ success: false, message: 'Auth validation failed', error: err.message });
    }
};

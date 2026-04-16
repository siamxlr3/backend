const CommentModel = require('../models/comment.model');
const { createClient } = require('@supabase/supabase-js');

// Helper to fetch user profiles (metadata) from Supabase natively 
// to map over comments natively since auth.users cannot be joined easily over the REST API without RLS bypasses
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

exports.getComments = async (req, res, next) => {
    try {
        const { task_id } = req.params;
        const { page = 1, per_page = 50 } = req.query;

        const limit = parseInt(per_page);
        const offset = (parseInt(page) - 1) * limit;

        const { data, count, error } = await CommentModel.findAllByTask(task_id, { limit, offset });
        if (error) throw error;

        // Map author names natively using Supabase Admin list (Optimized for small teams, requires caching in large scale)
        let mappedData = data;
        if (data && data.length > 0) {
            const { data: { users } } = await supabaseAdmin.auth.admin.listUsers();
            const userMap = new Map(users.map(u => [u.id, u.user_metadata?.name || u.email]));
            
            mappedData = data.map(comment => ({
                ...comment,
                author_name: userMap.get(comment.user_id) || 'Unknown User',
                is_mine: comment.user_id === req.user.id
            }));
        }

        const responsePayload = { data: mappedData, meta: { total: count, page: parseInt(page), per_page: limit } };

        res.status(200).json({ success: true, message: "Comments fetched directly", ...responsePayload });
    } catch (err) {
        next(err);
    }
};

exports.createComment = async (req, res, next) => {
    try {
        const { task_id } = req.params;
        const { message } = req.body;
        
        const { data, error } = await CommentModel.create({
            task_id,
            user_id: req.user.id,
            message
        });
        
        if (error) throw error;

        // Map back native structure for immediate UI consumption
        const returnData = {
            ...data,
            author_name: req.user.user_metadata?.name || req.user.email,
            is_mine: true
        };

        res.status(201).json({ success: true, message: "Comment created directly", data: returnData });
    } catch (err) { next(err); }
};

exports.deleteComment = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Secure layer: comment must belong to user deleting it
        const { error } = await CommentModel.remove(id, req.user.id);
        if (error) throw error;

        res.status(200).json({ success: true, message: "Comment deleted directly" });
    } catch (err) { next(err); }
};

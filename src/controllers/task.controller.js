const TaskModel = require('../models/task.model');
const { createClient } = require('@supabase/supabase-js');

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

exports.getTasks = async (req, res, next) => {
    try {
        const { search, status, page = 1, per_page = 10 } = req.query;
        const limit = parseInt(per_page);
        const offset = (parseInt(page) - 1) * limit;

        const { data, count, error } = await TaskModel.findAll({ search, status, limit, offset });
        if (error) throw error;

        let mappedData = data;
        if (data && data.length > 0) {
            const { data: { users } } = await supabaseAdmin.auth.admin.listUsers();
            const userMap = new Map(users.map(u => [u.id, u.user_metadata?.name || u.email]));
            
            mappedData = data.map(task => ({
                ...task,
                author_name: userMap.get(task.user_id) || 'Unknown User',
                is_mine: task.user_id === req.user.id
            }));
        }

        const responsePayload = { data: mappedData, meta: { total: count, page: parseInt(page), per_page: limit } };

        res.status(200).json({ success: true, message: "Tasks fetched directly", ...responsePayload });
    } catch (err) {
        next(err);
    }
};

exports.getTask = async (req, res, next) => {
    try {
        const { data, error } = await TaskModel.findById(req.params.id);
        if (error || !data) return res.status(404).json({ success: false, message: 'Task not found' });
        
        res.status(200).json({ success: true, message: "Task found directly", data });
    } catch (err) { next(err); }
};

exports.createTask = async (req, res, next) => {
    try {
        const { title, description, status } = req.body;
        
        const { data, error } = await TaskModel.create({
            user_id: req.user.id,
            title,
            description,
            status: status || 'pending'
        });
        
        if (error) throw error;

        res.status(201).json({ success: true, message: "Task created directly", data });
    } catch (err) { next(err); }
};

exports.updateTask = async (req, res, next) => {
    try {
        const { title, description, status } = req.body;
        
        const { data, error } = await TaskModel.update(req.params.id, { title, description, status });
        if (error) throw error;

        res.status(200).json({ success: true, message: "Task updated directly", data });
    } catch (err) { next(err); }
};

exports.deleteTask = async (req, res, next) => {
    try {
        const { error } = await TaskModel.remove(req.params.id);
        if (error) throw error;

        res.status(200).json({ success: true, message: "Task deleted directly" });
    } catch (err) { next(err); }
};

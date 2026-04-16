const { createClient } = require('@supabase/supabase-js');

// We must use the Admin API to fetch the master list of users from Supabase natively
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

exports.getUsers = async (req, res, next) => {
    try {
        const { search, page = 1, per_page = 10 } = req.query;

        // Fetch all auth users via Admin API
        const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();
        if (error) throw error;

        // Map them into our standard profile template shape
        let mappedUsers = users.map(u => ({
            id: u.id,
            email: u.email,
            name: u.user_metadata?.name || 'Unknown',
            status: u.user_metadata?.status ?? true,
            role: u.user_metadata?.role || 'user',
            created_at: u.created_at
        }));

        // Handle basic search filtering
        if (search) {
            const s = search.toLowerCase();
            mappedUsers = mappedUsers.filter(u => 
                u.name.toLowerCase().includes(s) || 
                u.email.toLowerCase().includes(s)
            );
        }

        // Handle pagination
        const limit = parseInt(per_page);
        const offset = (parseInt(page) - 1) * limit;
        const paginatedData = mappedUsers.slice(offset, offset + limit);

        const responsePayload = { 
            data: paginatedData, 
            meta: { total: mappedUsers.length, page: parseInt(page), per_page: limit } 
        };

        res.status(200).json({ success: true, message: "Users fetched natively", ...responsePayload });
    } catch (err) {
        next(err);
    }
};

exports.getUser = async (req, res, next) => {
    try {
        const { data: { user }, error } = await supabaseAdmin.auth.admin.getUserById(req.params.id);
        if (error || !user) return res.status(404).json({ success: false, message: 'User not found' });
        
        const mappedUser = {
            id: user.id,
            email: user.email,
            name: user.user_metadata?.name || 'Unknown',
            status: user.user_metadata?.status ?? true,
            role: user.user_metadata?.role || 'user',
            created_at: user.created_at
        };
        res.status(200).json({ success: true, message: "User found", data: mappedUser });
    } catch (err) { next(err); }
};

exports.createUser = async (req, res, next) => {
    res.status(501).json({ success: false, message: 'Use /api/auth/signup to create users.' });
};

exports.updateUser = async (req, res, next) => {
    try {
        const { name, status, role } = req.body;
        const { data: { user }, error } = await supabaseAdmin.auth.admin.updateUserById(req.params.id, {
            user_metadata: { name, status, role }
        });
        if (error) throw error;
        res.status(200).json({ success: true, message: "User updated natively", data: user });
    } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
    try {
        const { error } = await supabaseAdmin.auth.admin.deleteUser(req.params.id);
        if (error) throw error;
        res.status(200).json({ success: true, message: "User deleted natively" });
    } catch (err) { next(err); }
};

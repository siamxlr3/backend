const supabase = require('../config/supabase');

class UserModel {
    static async findAll({ search, status, limit, offset }) {
        let query = supabase.from('users').select('id, name, email, status', { count: 'exact' });

        if (search) query = query.ilike('name', `%${search}%`);
        if (status) query = query.eq('status', status === 'true');
        
        return query.range(offset, offset + limit - 1).order('created_at', { ascending: false });
    }

    static async findById(id) {
        return supabase.from('users').select('id, name, email, status').eq('id', id).single();
    }

    static async update(id, updates) {
        return supabase.from('users').update(updates).eq('id', id).select().single();
    }

    static async remove(id) {
        return supabase.from('users').delete().eq('id', id);
    }
}

module.exports = UserModel;

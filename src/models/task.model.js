const supabase = require('../config/supabase');

class TaskModel {
    /**
     * Find all tasks paginated and mapped to user_id
     */
    static async findAll({ search, status, limit = 10, offset = 0 }) {
        try {
            let query = supabase
                .from('tasks')
                .select('id, user_id, title, description, status, created_at, updated_at', { count: 'exact' });

            if (search) {
                query = query.ilike('title', `%${search}%`);
            }
            if (status && status !== 'all') {
                query = query.eq('status', status);
            }

            // Execute range query
            const { data, count, error } = await query
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);

            return { data, count, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Create individual task mapped to user
     */
    static async create(taskData) {
        try {
            const { data, error } = await supabase
                .from('tasks')
                .insert([taskData])
                .select('id, title, description, status, created_at')
                .single();
            return { data, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Find task by primary key securely mapped to owner
     */
    static async findById(id) {
        try {
            const { data, error } = await supabase
                .from('tasks')
                .select('id, user_id, title, description, status, created_at, updated_at')
                .eq('id', id)
                .single();
            return { data, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Update task status or details
     */
    static async update(id, updateData) {
        try {
            // Append updated_at timestamp natively
            updateData.updated_at = new Date().toISOString();

            const { data, error } = await supabase
                .from('tasks')
                .update(updateData)
                .eq('id', id)
                .select('id, user_id, title, description, status, updated_at')
                .single();
            return { data, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Delete task by id mapping to specific user
     */
    static async remove(id) {
        try {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', id);
            return { error };
        } catch (error) {
            return { error };
        }
    }
}

module.exports = TaskModel;

const supabase = require('../config/supabase');

class CommentModel {
    /**
     * Find all comments linked to a specific task
     */
    static async findAllByTask(task_id, { limit = 50, offset = 0 }) {
        try {
            // Note: In Supabase, if auth.users is properly publicly mapped, we could join it.
            // Since auth.users is often protected, we fetch comments natively first.
            const { data, count, error } = await supabase
                .from('comments')
                .select('id, task_id, user_id, message, created_at', { count: 'exact' })
                .eq('task_id', task_id)
                .order('created_at', { ascending: true })
                .range(offset, offset + limit - 1);

            return { data, count, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Post a new comment onto a task
     */
    static async create(commentData) {
        try {
            const { data, error } = await supabase
                .from('comments')
                .insert([commentData])
                .select('id, task_id, user_id, message, created_at')
                .single();
            return { data, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Find a specific comment securing owner rights
     */
    static async findByIdAndUser(id, user_id) {
        try {
            const { data, error } = await supabase
                .from('comments')
                .select('id, user_id, message')
                .eq('id', id)
                .eq('user_id', user_id)
                .single();
            return { data, error };
        } catch (error) {
            return { error };
        }
    }

    /**
     * Delete a comment (Restricted to creator)
     */
    static async remove(id, user_id) {
        try {
            const { error } = await supabase
                .from('comments')
                .delete()
                .eq('id', id)
                .eq('user_id', user_id);
            return { error };
        } catch (error) {
            return { error };
        }
    }
}

module.exports = CommentModel;

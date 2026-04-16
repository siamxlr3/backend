const supabase = require('../config/supabase');
const { createClient } = require('@supabase/supabase-js');

let supabaseAdmin = null;
if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    supabaseAdmin = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );
}

exports.signup = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        
        let authUser = null;
        let authSession = null;

        if (supabaseAdmin) {
            console.log("Using Admin Auth Bypass with Metadata...");
            const { data, error } = await supabaseAdmin.auth.admin.createUser({
                email,
                password,
                email_confirm: true,
                user_metadata: { name, status: true, role: 'user' }
            });
            if (error) return res.status(400).json({ success: false, message: error.message });
            authUser = data.user;

            const { data: loginData } = await supabase.auth.signInWithPassword({ email, password });
            authSession = loginData?.session;
        } else {
            console.log("Using Standard Auth with Metadata...");
            const { data, error } = await supabase.auth.signUp({ 
                email, 
                password,
                options: { data: { name, status: true, role: 'user' } }
            });
            if (error) return res.status(400).json({ success: false, message: error.message });
            if (!data.user) return res.status(400).json({ success: false, message: 'Signup failed' });
            authUser = data.user;
            authSession = data.session;
        }

        // We bypassed the custom table! User metadata is stored natively in Supabase Auth now!
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: { session: authSession, user: authUser }
        });
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return res.status(401).json({ success: false, message: error.message });

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: data
        });
    } catch (err) {
        next(err);
    }
};

exports.logout = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (token) {
            await supabase.auth.signOut(token);
        }
        res.status(200).json({ success: true, message: "Logged out successfully" });
    } catch (err) {
        next(err);
    }
};

exports.getMe = async (req, res, next) => {
    try {
        if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
        res.status(200).json({ success: true, message: "Profile fetched", data: req.user });
    } catch (err) {
        next(err);
    }
};

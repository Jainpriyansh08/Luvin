
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load env vars manually since we are outside Next.js context
const envPath = path.resolve(__dirname, '../.env.local');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = envConfig.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function signUp() {
    const email = 'mentalpj28@gmail.com';
    const password = 'test4@123';

    console.log(`Attempting to sign up user: ${email}`);

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        console.error('Error creating user:', error.message);
    } else {
        console.log('User creation successful!');
        console.log('User ID:', data.user?.id);
        if (data.session) {
            console.log('Session active immediately (Email confirmation likely disabled).');
        } else {
            console.log('No active session. Please CHECK YOUR EMAIL for a confirmation link.');
        }
    }
}

signUp();


const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load env vars
const envPath = path.resolve(__dirname, '../.env.local');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = envConfig.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function forceFix() {
    const email = 'mentalpj28@gmail.com';
    const password = 'test4@123';

    console.log(`Logging in as ${email}...`);

    const { data: { session }, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (loginError) {
        console.error('Login failed:', loginError.message);
        return;
    }

    console.log('Login successful. Checking profile...');
    const user = session.user;

    // Check if profile exists
    const { data: profile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (profile) {
        console.log('Profile ALREADY EXISTS:', profile);
        return;
    }

    console.log('Profile missing. Attempting to insert...');

    const { data: stringData, error: insertError } = await supabase
        .from('profiles')
        .insert([
            { id: user.id, email: user.email, full_name: 'Test User' }
        ])
        .select();

    if (insertError) {
        console.error('Failed to insert profile:', insertError.message);
    } else {
        console.log('SUCCESS! Profile created:', stringData);
    }
}

forceFix();

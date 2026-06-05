const supabaseUrl = 'https://mluvvnoutzaebobrytbm.supabase.co';
const apiKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdXZ2bm91dHphZWJvYnJ5dGJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMDczNTMsImV4cCI6MjA5NTc4MzM1M30.cw6uPzVHKs0AXWYcYYGN1vVgjmPJTUeaaLMRuq694bM';

async function testLogin() {
  const loginUrl = `${supabaseUrl}/auth/v1/token?grant_type=password`;
  const email = 'Rishu@gmail.com';
  const password = '123456789';

  console.log(`Attempting login for ${email}...`);

  try {
    const res = await fetch(loginUrl, {
      method: 'POST',
      headers: {
        'apikey': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    if (res.status !== 200) {
      const errText = await res.text();
      console.error(`Login failed with status ${res.status}:`, errText);
      return;
    }

    const authData = await res.json();
    const token = authData.access_token;
    const userId = authData.user.id;
    console.log('Login successful!');
    console.log(`User ID: ${userId}`);

    // Now fetch the profile using the access token
    console.log('\nFetching profile from profiles table...');
    const profileUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${userId}&select=*`;
    const profileRes = await fetch(profileUrl, {
      headers: {
        'apikey': apiKey,
        'Authorization': `Bearer ${token}`
      }
    });

    if (profileRes.status !== 200) {
      const errText = await profileRes.text();
      console.error(`Failed to fetch profile (Status ${profileRes.status}):`, errText);
      return;
    }

    const profiles = await profileRes.json();
    if (profiles && profiles.length > 0) {
      console.log('Profile found:');
      console.log(JSON.stringify(profiles[0], null, 2));
    } else {
      console.log('No profile found for this user (user exists but onboarding profile row is missing).');
    }
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

testLogin();

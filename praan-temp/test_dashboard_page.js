const supabaseUrl = 'https://mluvvnoutzaebobrytbm.supabase.co';
const apiKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdXZ2bm91dHphZWJvYnJ5dGJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMDczNTMsImV4cCI6MjA5NTc4MzM1M30.cw6uPzVHKs0AXWYcYYGN1vVgjmPJTUeaaLMRuq694bM';

async function testDashboardPage() {
  const email = 'Rishu@gmail.com';
  const password = '123456789';

  console.log('Logging in to get session...');
  const loginUrl = `${supabaseUrl}/auth/v1/token?grant_type=password`;
  let authData;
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
      console.error('Login failed');
      return;
    }
    authData = await res.json();
  } catch (err) {
    console.error('Auth error', err);
    return;
  }

  const sessionObj = {
    access_token: authData.access_token,
    refresh_token: authData.refresh_token,
    user: authData.user,
    token_type: authData.token_type,
    expires_in: authData.expires_in,
    expires_at: Math.floor(Date.now() / 1000) + authData.expires_in
  };
  const cookieValue = JSON.stringify(sessionObj);
  const cookieHeader = `sb-mluvvnoutzaebobrytbm-auth-token=${cookieValue}`;

  console.log('Sending GET request to http://localhost:3002/user/dashboard...');
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const res = await fetch('http://localhost:3002/user/dashboard', {
      headers: {
        'Cookie': cookieHeader
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    console.log(`Response Status: ${res.status}`);
    const text = await res.text();
    if (res.status === 200) {
      console.log('✅ Dashboard page fetched successfully (200 OK)!');
      console.log('HTML snippet:', text.slice(0, 500));
    } else {
      console.error(`❌ Dashboard page failed with status ${res.status}:`, text.slice(0, 1000));
    }
  } catch (err) {
    console.error('❌ Request failed or timed out:', err.message);
  }
}

testDashboardPage();

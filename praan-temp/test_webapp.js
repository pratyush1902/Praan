const supabaseUrl = 'https://mluvvnoutzaebobrytbm.supabase.co';
const apiKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdXZ2bm91dHphZWJvYnJ5dGJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMDczNTMsImV4cCI6MjA5NTc4MzM1M30.cw6uPzVHKs0AXWYcYYGN1vVgjmPJTUeaaLMRuq694bM';

async function runTest() {
  const email = 'Rishu@gmail.com';
  const password = '123456789';

  console.log('=== STEP 1: AUTHENTICATION (LOGIN) ===');
  const loginUrl = `${supabaseUrl}/auth/v1/token?grant_type=password`;
  let token, userId, authData;
  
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
      console.error(`❌ Login failed with status ${res.status}:`, await res.text());
      return;
    }

    authData = await res.json();
    token = authData.access_token;
    userId = authData.user.id;
    console.log(`✅ Login successful! User ID: ${userId}\n`);
  } catch (err) {
    console.error('❌ Authentication failed:', err);
    return;
  }

  // Construct the Supabase SSR session cookie to pass middleware checks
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

  console.log('=== STEP 2: PROFILE RETRIEVAL ===');
  let originalProfile = null;
  try {
    const profileUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${userId}&select=*`;
    const res = await fetch(profileUrl, {
      headers: {
        'apikey': apiKey,
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.status === 200) {
      const data = await res.json();
      if (data && data.length > 0) {
        originalProfile = data[0];
        console.log(`✅ Profile retrieved successfully.`);
        console.log(`   Name: ${originalProfile.full_name || 'Not set'}`);
        console.log(`   Onboarding Completed: ${originalProfile.onboarding_completed}`);
        console.log(`   Medical Conditions:`, originalProfile.medical_conditions || []);
      } else {
        console.log('ℹ️ No profile row exists yet (new signup).');
      }
    } else {
      console.error(`❌ Profile retrieval failed (Status ${res.status}):`, await res.text());
    }
    console.log();
  } catch (err) {
    console.error('❌ Profile retrieval failed:', err);
  }

  console.log('=== STEP 3: SIMULATING ONBOARDING SUBMISSIONS (UPSERT) ===');
  const categoriesToTest = ['child', 'female', 'lifestyle', 'mental'];
  
  for (const category of categoriesToTest) {
    console.log(`Testing onboarding upsert for category: "${category}"...`);
    
    const conditionsToSave = [];
    if (category === 'female') {
      conditionsToSave.push('Cycle: Regular', 'Pregnancy: No');
    } else if (category === 'mental') {
      conditionsToSave.push('Stress: Medium', 'Therapy: Never');
    } else if (category === 'child') {
      conditionsToSave.push('Vaccination: Up to date');
    }
    conditionsToSave.push(`Category: ${category}`);
    
    const profileData = {
      id: userId,
      full_name: 'Rishu Test',
      phone: '1234567890',
      age: 28,
      gender: 'Female',
      height: 165,
      weight: 60,
      blood_group: 'O+',
      medical_conditions: conditionsToSave,
      current_medications: [],
      health_goals: category === 'female' ? ['cycle_tracking', 'pcos_management'] : ['better_sleep'],
      onboarding_completed: true,
      updated_at: new Date().toISOString()
    };

    if (category === 'lifestyle') {
      profileData.smoking = 'Never';
      profileData.alcohol = 'Never';
      profileData.sleep_hours = 8;
      profileData.activity_level = 'Moderate';
    }

    try {
      const upsertUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${userId}`;
      const upsertRes = await fetch(upsertUrl, {
        method: 'POST',
        headers: {
          'apikey': apiKey,
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify(profileData)
      });

      if (upsertRes.status === 200 || upsertRes.status === 201 || upsertRes.status === 204) {
        console.log(`✅ Onboarding upsert for "${category}" succeeded! (Status ${upsertRes.status})`);
      } else {
        console.error(`❌ Onboarding upsert for "${category}" failed with status ${upsertRes.status}:`, await upsertRes.text());
      }
    } catch (err) {
      console.error(`❌ Upsert error for "${category}":`, err);
    }
  }
  console.log();

  console.log('=== STEP 4: TESTING AI HEALTH ADVISOR API ===');
  for (const category of categoriesToTest) {
    console.log(`Requesting AI advisory for category: "${category}"...`);
    const advisoryPayload = {
      age: 28,
      gender: 'Female',
      weight: 60,
      height: 165,
      sleep: 8,
      activityLevel: 'Moderate',
      healthGoals: category === 'female' ? ['Cycle Tracking'] : ['Better Sleep'],
      medicalConditions: category === 'female' ? ['Category: female', 'Cycle: Regular'] : [`Category: ${category}`],
      healthCategory: category,
      bmr: 1350,
      tdee: 1850,
      waterTarget: 2.2,
      proteinTarget: 75
    };

    try {
      const localApiUrl = 'http://localhost:3002/api/ai/advisory';
      const apiRes = await fetch(localApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookieHeader
        },
        body: JSON.stringify(advisoryPayload)
      });

      if (apiRes.status === 200) {
        const data = await apiRes.json();
        console.log(`✅ AI Advice generated successfully for "${category}":`);
        console.log('--- Advice content ---');
        console.log(data.content);
        console.log('----------------------');
      } else {
        console.error(`❌ AI Advisory call failed (Status ${apiRes.status}):`, await apiRes.text());
      }
    } catch (err) {
      console.error(`❌ AI Advisory API route call failed (is dev server running on port 3002?):`, err.message);
    }
    console.log();
  }

  if (originalProfile) {
    console.log('=== RESTORING ORIGINAL PROFILE ===');
    try {
      const restoreUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${userId}`;
      const res = await fetch(restoreUrl, {
        method: 'POST',
        headers: {
          'apikey': apiKey,
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify(originalProfile)
      });
      if (res.status === 200 || res.status === 201 || res.status === 204) {
        console.log('✅ Original profile successfully restored.');
      } else {
        console.error('❌ Failed to restore original profile:', await res.text());
      }
    } catch (err) {
      console.error('❌ Error restoring profile:', err);
    }
  }
}

runTest();

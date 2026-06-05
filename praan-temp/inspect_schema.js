const apiKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdXZ2bm91dHphZWJvYnJ5dGJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMDczNTMsImV4cCI6MjA5NTc4MzM1M30.cw6uPzVHKs0AXWYcYYGN1vVgjmPJTUeaaLMRuq694bM';

async function testSelect(columns) {
  const url = `https://mluvvnoutzaebobrytbm.supabase.co/rest/v1/profiles?select=${columns}&limit=1`;
  try {
    const res = await fetch(url, {
      headers: {
        'apikey': apiKey,
        'Authorization': `Bearer ${apiKey}`
      }
    });
    console.log(`Select (${columns}) -> Status: ${res.status}`);
    const text = await res.text();
    console.log(`Response:`, text);
  } catch (error) {
    console.error(`Select (${columns}) failed:`, error);
  }
}

async function main() {
  console.log('Testing select with wildcard *:');
  await testSelect('*');
}

main();

const testIntegration = async () => {
  console.log('--- Starting Integration Tests for InterviewMentor AI ---');
  const baseUrl = 'http://localhost:5000/api';

  try {
    // Test base route
    console.log('Testing Base Route...');
    const baseRes = await fetch('http://localhost:5000/');
    const baseData = await baseRes.json();
    console.log('Result:', baseData);

    // Test Registration
    const testEmail = `developer_${Math.floor(Math.random() * 100000)}@example.com`;
    console.log(`\nTesting Registration with email: ${testEmail}...`);
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Integration Test User',
        email: testEmail,
        password: 'password123'
      })
    });
    const regData = await regRes.json();
    console.log('Reg Result:', regData.success ? 'SUCCESS' : 'FAILED', regData.message || '');
    
    if (!regData.success) {
      throw new Error('Registration failed.');
    }

    const token = regData.token;

    // Test Login
    console.log('\nTesting Login...');
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    console.log('Login Result:', loginData.success ? 'SUCCESS' : 'FAILED');

    // Test Dashboard Stats (Protected Route)
    console.log('\nTesting Protected Dashboard Stats Route...');
    const statsRes = await fetch(`${baseUrl}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const statsData = await statsRes.json();
    console.log('Stats Result:', statsData.success ? 'SUCCESS' : 'FAILED');
    if (statsData.success) {
      console.log('Initial stats payload:', statsData.stats);
    }

    console.log('\n--- All Integration Tests Completed Successfully! ---');
    process.exit(0);
  } catch (error) {
    console.error('\n--- Integration Tests Failed! ---');
    console.error(error.message);
    process.exit(1);
  }
};

testIntegration();

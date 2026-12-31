async function runTests() {
  const baseUrl = 'http://localhost:3001';
  const email = `test_${Date.now()}@example.com`;
  const password = 'securepassword123';

  console.log('1. Testing Registration...');
  const regRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name: 'Integration Test User' }),
  });
  const regData = await regRes.json();
  console.log('Register response:', regRes.status, regData);
  if (regRes.status !== 200) throw new Error('Registration failed');

  console.log('\n2. Testing Login...');
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const loginData = await loginRes.json();
  const setCookie = loginRes.headers.get('set-cookie');
  console.log('Login response:', loginRes.status, loginData);
  console.log('Set-Cookie header:', setCookie);
  if (loginRes.status !== 200 || !setCookie) throw new Error('Login failed');

  // Extract session_id cookie
  const cookieHeader = setCookie.split(';')[0];
  console.log('Using cookie for subsequent requests:', cookieHeader);

  console.log('\n3. Testing GET /auth/me...');
  const meRes = await fetch(`${baseUrl}/auth/me`, {
    method: 'GET',
    headers: { Cookie: cookieHeader },
  });
  const meData = await meRes.json();
  console.log('/auth/me response:', meRes.status, meData);
  if (meRes.status !== 200 || meData.user.email !== email) throw new Error('/auth/me failed');

  console.log('\n4. Testing Logout...');
  const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
    method: 'POST',
    headers: { Cookie: cookieHeader },
  });
  const logoutData = await logoutRes.json();
  console.log('Logout response:', logoutRes.status, logoutData);
  if (logoutRes.status !== 200) throw new Error('Logout failed');

  console.log('\n5. Testing GET /auth/me after logout...');
  const meAfterLogoutRes = await fetch(`${baseUrl}/auth/me`, {
    method: 'GET',
    headers: { Cookie: cookieHeader },
  });
  const meAfterLogoutData = await meAfterLogoutRes.json();
  console.log('/auth/me after logout response:', meAfterLogoutRes.status, meAfterLogoutData);
  if (meAfterLogoutRes.status !== 401) throw new Error('Auth me should have failed after logout');

  console.log('\nAll tests passed successfully!');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

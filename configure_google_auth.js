/**
 * Script to configure Google OAuth provider for the Supabase project.
 * 
 * Usage:
 *   node configure_google_auth.js <SUPABASE_ACCESS_TOKEN> <GOOGLE_CLIENT_ID> <GOOGLE_CLIENT_SECRET>
 * 
 * Or set the environment variables:
 *   SUPABASE_ACCESS_TOKEN, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
 * and run:
 *   node configure_google_auth.js
 */

const https = require('https');

const projectRef = 'ajmvqxmjxzxjetaipkzd';

// Get credentials from args or env
const supabaseToken = process.argv[2] || process.env.SUPABASE_ACCESS_TOKEN;
const googleClientId = process.argv[3] || process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.argv[4] || process.env.GOOGLE_CLIENT_SECRET;

if (!supabaseToken || !googleClientId || !googleClientSecret) {
  console.error('Error: Missing required credentials.');
  console.error('\nUsage:');
  console.error('  node configure_google_auth.js <SUPABASE_ACCESS_TOKEN> <GOOGLE_CLIENT_ID> <GOOGLE_CLIENT_SECRET>');
  console.error('\nOr define these environment variables and run:');
  console.error('  node configure_google_auth.js');
  process.exit(1);
}

const data = JSON.stringify({
  external_google_enabled: true,
  external_google_client_id: googleClientId,
  external_google_secret: googleClientSecret
});

const options = {
  hostname: 'api.supabase.com',
  port: 443,
  path: `/v1/projects/${projectRef}/config/auth`,
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${supabaseToken}`,
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log(`Sending request to configure Google Auth for project ${projectRef}...`);

const req = https.request(options, (res) => {
  let responseBody = '';

  res.on('data', (chunk) => {
    responseBody += chunk;
  });

  res.on('end', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      console.log('\nSUCCESS: Google Auth configured successfully!');
      console.log('You can now log in using Google OAuth.');
    } else {
      console.error(`\nFAILED: Server returned status code ${res.statusCode}`);
      console.error('Response:');
      try {
        console.error(JSON.stringify(JSON.parse(responseBody), null, 2));
      } catch {
        console.error(responseBody);
      }
    }
  });
});

req.on('error', (error) => {
  console.error('\nNetwork Error:', error);
});

req.write(data);
req.end();

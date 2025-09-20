require('dotenv').config();
const { connectToDatabase } = require('./db');
const { storage } = require('./storage');

async function testLogin(email, password) {
  await connectToDatabase();

  const user = await storage.findUserByEmail(email);
  if (!user) return console.log('❌ User not found');

  const valid = await storage.verifyPassword(user, password);
  if (!valid) return console.log('❌ Incorrect password');

  console.log('✅ Login successful!');
  console.log('User info:', {
    email: user.email,
    role: user.role,
    name: user.firstName || user.name,
  });
}

// Test credentials
testLogin('auditor@example.com', 'auditor123'); // Auditor
// testLogin('ngo@example.com', 'ngo123'); // NGO

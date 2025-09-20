require('dotenv').config();
const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');

async function hashPasswordsAndUpdate() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error('DATABASE_URL is not set in .env');

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'carbon_credit_platform');
    const usersCollection = db.collection('users');

    // Define users and their new passwords
    const users = [
      { email: 'auditor@example.com', password: 'auditor123' },
      { email: 'ngo@example.com', password: 'ngo123' },
    ];

    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      const result = await usersCollection.updateOne(
        { email: user.email },
        { $set: { password: hashedPassword } }
      );

      if (result.matchedCount === 0) {
        console.log(`❌ User with email ${user.email} not found`);
      } else {
        console.log(`✅ Updated password for ${user.email}`);
      }
    }

    console.log('All passwords updated successfully!');
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await client.close();
  }
}

hashPasswordsAndUpdate();

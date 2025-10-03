import { config } from 'dotenv';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

// Load environment variables
config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Environment variables loaded:');
console.log('MONGODB_URI:', MONGODB_URI ? 'Set' : 'Not set');

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set in environment variables');
  process.exit(1);
}
async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI!);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('interview-platform');
    
    // Clear existing data
    await db.collection('users').deleteMany({});
    console.log('Cleared existing users');
    
    // Create test users
    const users = [
      {
        name: 'John Interviewer',
        email: 'interviewer@test.com',
        password: await bcrypt.hash('password123', 10),
        role: 'interviewer',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Jane Candidate',
        email: 'candidate@test.com',
        password: await bcrypt.hash('password123', 10),
        role: 'candidate',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    await db.collection('users').insertMany(users);
    console.log('Created test users');
    
    console.log('\nTest credentials:');
    console.log('Interviewer: interviewer@test.com / password123');
    console.log('Candidate: candidate@test.com / password123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await client.close();
  }
}

seedDatabase();
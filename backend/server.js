const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const app = require('./app');

dotenv.config();

const start = async () => {
  await connectDB();

  if (global.usingMemoryDB) {
    console.log('Seeding in-memory database...');
    try {
      await require('./seeds/seed')();
      console.log('Seed completed for in-memory database');
    } catch (err) {
      console.error('Seed error:', err.message);
    }
  }

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API: http://localhost:${PORT}/api`);
    console.log(`Using in-memory DB: ${global.usingMemoryDB || false}`);
    console.log('');
    console.log('Admin login: admin@example.com / Admin123');
    console.log('User login:  customer@example.com / Customer123');
  });
};

start();

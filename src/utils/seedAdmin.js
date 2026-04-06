const User = require('../models/User');

const seedAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return;
  }

  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existingAdmin) {
    return;
  }

  await User.create({
    name: ADMIN_NAME || 'System Admin',
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'admin',
    status: 'active'
  });

  console.log('Default admin user created');
};

if (require.main === module) {
  const dotenv = require('dotenv');
  const path = require('path');
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  const connectDB = require('../config/database');

  (async () => {
    try {
      await connectDB();
      await seedAdmin();
      process.exit(0);
    } catch (error) {
      console.error(error.message);
      process.exit(1);
    }
  })();
}

module.exports = seedAdmin;
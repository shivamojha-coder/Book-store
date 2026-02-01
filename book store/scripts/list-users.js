require('dotenv').config();
const mongoose = require('mongoose');
const path = require('path');

// Load User model
const User = require(path.join(__dirname, '..', 'models', 'User'));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore';

async function main() {
  const mode = (process.argv[2] || 'list').toLowerCase();
  const limitArg = parseInt(process.argv[3] || '10', 10);
  const limit = Number.isFinite(limitArg) ? limitArg : 10;

  try {
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });

    if (mode === 'count') {
      const count = await User.countDocuments();
      console.log('User count:', count);
    } else if (mode === 'list') {
      const users = await User.find({}, { name: 1, email: 1, mobile: 1, isVerified: 1, createdAt: 1 })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      console.log(`Showing latest ${users.length} users:`);
      console.table(users.map(u => ({
        name: u.name || '-',
        email: u.email || '-',
        mobile: u.mobile || '-',
        verified: !!u.isVerified,
        createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : '-'
      })));
    } else {
      console.log('Usage:');
      console.log('  node scripts/list-users.js count            # show total user count');
      console.log('  node scripts/list-users.js list [limit]    # list latest users');
    }
  } catch (err) {
    console.error('Mongo error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

main();

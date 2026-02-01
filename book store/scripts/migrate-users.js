require('dotenv').config();
const mongoose = require('mongoose');
const path = require('path');

const User = require(path.join(__dirname, '..', 'models', 'User'));
const userSchema = User.schema;

const LOCAL_MONGODB = 'mongodb://localhost:27017/bookstore';
const ATLAS_MONGODB = process.env.MONGODB_URI;

async function migrate() {
  let localConn = null;
  let atlasConn = null;

  try {
    console.log('Connecting to local MongoDB...');
    localConn = await mongoose.createConnection(LOCAL_MONGODB, { useNewUrlParser: true, useUnifiedTopology: true });
    const LocalUser = localConn.model('User', userSchema);

    console.log('Connecting to Atlas MongoDB...');
    atlasConn = await mongoose.createConnection(ATLAS_MONGODB, { useNewUrlParser: true, useUnifiedTopology: true });
    const AtlasUser = atlasConn.model('User', userSchema);

    // Get all users from local
    const localUsers = await LocalUser.find({});
    console.log(`Found ${localUsers.length} users in local MongoDB`);

    if (localUsers.length === 0) {
      console.log('No users to migrate.');
      process.exit(0);
    }

    // Insert into Atlas
    const result = await AtlasUser.insertMany(localUsers);
    console.log(`✅ Successfully migrated ${result.length} users to MongoDB Atlas!`);

    // Verify
    const atlasCount = await AtlasUser.countDocuments();
    console.log(`Total users in Atlas now: ${atlasCount}`);

  } catch (err) {
    console.error('Migration error:', err.message);
    process.exit(1);
  } finally {
    if (localConn) await localConn.disconnect();
    if (atlasConn) await atlasConn.disconnect();
    process.exit(0);
  }
}

migrate();

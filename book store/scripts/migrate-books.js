/*
 * Migrate books from local MongoDB to MongoDB Atlas
 */
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const localUri = 'mongodb://localhost:27017/bookstore';
const atlasUri = process.env.MONGODB_URI;

if (!atlasUri) {
  console.error('❌ MONGODB_URI is missing in .env. Please set your Atlas connection string.');
  process.exit(1);
}

async function migrateBooks() {
  console.log('🚚 Starting books migration...');
  const BookModel = require('../models/Book');
  const bookSchema = BookModel.schema;

  // Create separate connections for local and Atlas
  const localConn = mongoose.createConnection(localUri, { useNewUrlParser: true, useUnifiedTopology: true });
  const atlasConn = mongoose.createConnection(atlasUri, { useNewUrlParser: true, useUnifiedTopology: true });

  // Models bound to each connection
  const LocalBook = localConn.model('Book', bookSchema);
  const AtlasBook = atlasConn.model('Book', bookSchema);

  try {
    await Promise.all([
      new Promise((resolve, reject) => localConn.once('open', resolve).on('error', reject)),
      new Promise((resolve, reject) => atlasConn.once('open', resolve).on('error', reject)),
    ]);
    console.log('🔌 Connected to local and Atlas databases');

    const localCount = await LocalBook.countDocuments();
    console.log(`📚 Local books count: ${localCount}`);

    if (localCount === 0) {
      console.log('ℹ️ No books found in local DB. If you want, run the seeder to populate Atlas directly: node scripts/seed-books.js');
      return;
    }

    const books = await LocalBook.find({}).lean();
    console.log(`🧾 Preparing ${books.length} books for upsert into Atlas...`);

    const ops = books.map((b) => ({
      updateOne: {
        filter: { _id: b._id },
        update: { $set: b },
        upsert: true,
      },
    }));

    const bulkRes = await AtlasBook.bulkWrite(ops, { ordered: false });
    console.log('✅ Bulk upsert completed:', JSON.stringify(bulkRes, null, 2));

    const atlasCount = await AtlasBook.countDocuments();
    console.log(`🌎 Atlas books count: ${atlasCount}`);

    if (atlasCount >= localCount) {
      console.log(`🎉 Successfully migrated books to MongoDB Atlas! Total in Atlas: ${atlasCount}`);
    } else {
      console.warn('⚠️ Atlas count is less than local. Some documents may have failed to upsert.');
    }
  } catch (err) {
    console.error('❌ Migration error:', err);
    process.exitCode = 1;
  } finally {
    try {
      await Promise.all([localConn.close(), atlasConn.close()]);
      console.log('🔒 Connections closed');
    } catch (closeErr) {
      console.warn('⚠️ Error while closing connections:', closeErr.message);
    }
  }
}

migrateBooks();

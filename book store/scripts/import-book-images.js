// Import local book images into public/images/books and update DB image paths
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const Book = require('../models/Book');

function log(msg) { console.log(`[import-images] ${msg}`); }

function sanitize(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .trim();
}

async function main() {
  const srcDir = process.argv[2] || process.env.BOOK_IMAGES_DIR;
  if (!srcDir) {
    console.error('ERROR: Provide source images directory as arg or set BOOK_IMAGES_DIR in .env');
    console.error('Usage: node scripts/import-book-images.js "C:\\path\\to\\images"');
    process.exit(1);
  }

  const absSrc = path.resolve(srcDir);
  const destDir = path.resolve(path.join(__dirname, '..', 'public', 'images', 'books'));
  fs.mkdirSync(destDir, { recursive: true });

  log(`Source: ${absSrc}`);
  log(`Destination: ${destDir}`);

  // Collect candidate image files
  const exts = new Set(['.jpg', '.jpeg', '.png', '.webp']);
  let files = [];
  try {
    files = fs.readdirSync(absSrc)
      .filter(f => exts.has(path.extname(f).toLowerCase()))
      .map(f => ({ name: f, base: path.parse(f).name, ext: path.extname(f).toLowerCase(), full: path.join(absSrc, f) }));
  } catch (e) {
    console.error('ERROR: Unable to read source directory:', e.message);
    process.exit(1);
  }

  if (files.length === 0) {
    console.error('No image files found in source directory.');
    process.exit(1);
  }

  // Build lookup by sanitized base name
  const lookup = new Map();
  for (const file of files) {
    lookup.set(sanitize(file.base), file);
  }

  // Connect DB
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore';
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  log('Connected to MongoDB');

  const books = await Book.find({}).lean();
  log(`Found ${books.length} books`);

  let assigned = 0;
  let fallbackIdx = 0;

  for (const book of books) {
    const titleKey = sanitize(book.title);
    const authorKey = sanitize(book.author);

    let match = lookup.get(titleKey) || lookup.get(authorKey);

    if (!match) {
      // Try partial includes
      match = files.find(f => sanitize(f.base).includes(titleKey)) || files.find(f => sanitize(f.base).includes(authorKey));
    }

    if (!match) {
      // Fallback: assign next image in list to any book missing a local image
      match = files[fallbackIdx % files.length];
      fallbackIdx++;
    }

    const destName = `${sanitize(book.title)}${match.ext}`;
    const destPath = path.join(destDir, destName);

    try {
      fs.copyFileSync(match.full, destPath);
    } catch (e) {
      console.error(`Failed to copy for book '${book.title}':`, e.message);
      continue;
    }

    const publicPath = `/images/books/${destName}`;
    await Book.updateOne({ _id: book._id }, { $set: { image: publicPath } });
    assigned++;
    log(`Set image for '${book.title}' -> ${publicPath}`);
  }

  log(`Updated ${assigned} book images`);
  await mongoose.disconnect();
  log('Done');
}

main().catch(err => { console.error(err); process.exit(1); });

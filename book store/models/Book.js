const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Self-Help',
      'Finance',
      'Communication',
      'Motivation',
      'Business',
      'Psychology',
      'Novel',
      'Fiction',
      'Romance',
      'Academic',
      'Biography',
      'Other'
    ]
  },
  genre: {
    type: String
  },
  language: {
    type: String,
    default: 'English'
  },
  pages: {
    type: Number
  },
  price: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    default: 0
  },
  image: {
    type: String,
    default: 'https://via.placeholder.com/300x400?text=Book+Cover'
  },
  isbn: {
    type: String
  },
  publishedYear: {
    type: Number
  },
  publisher: {
    type: String
  },
  salesCount: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Book', bookSchema);


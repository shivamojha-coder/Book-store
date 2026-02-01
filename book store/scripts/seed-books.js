// Seed script to add sample books to database with actual images
const mongoose = require('mongoose');
const Book = require('../models/Book');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Comprehensive book data with images from all categories
const bookImageMap = {
    // Personal Development & Motivation
    "Atomic Habits â€“ James Clear.jpg": {
        title: "Atomic Habits",
        author: "James Clear",
        description: "An easy and proven way to build good habits and break bad ones. Tiny changes that make remarkable results.",
        category: "Self-Help",
        genre: "Self-Help",
        language: "English",
        pages: 320,
        price: 599,
        discount: 15,
        stock: 100,
        publishedYear: 2018,
        publisher: "Avery",
        salesCount: 500,
        featured: true
    },
    "Personal development/The 7 Habits of Highly Effective People â€“ Stephen Covey.jpg": {
        title: "The 7 Habits of Highly Effective People",
        author: "Stephen Covey",
        description: "A powerful lesson in personal change. The 7 habits are principles of fairness, integrity, and human dignity.",
        category: "Self-Help",
        genre: "Self-Help",
        language: "English",
        pages: 384,
        price: 649,
        discount: 20,
        stock: 75,
        publishedYear: 1989,
        publisher: "Free Press",
        salesCount: 450,
        featured: true
    },
    "Motivation & Success/Awaken the Giant Within â€“ Tony Robbins.jpg": {
        title: "Awaken the Giant Within",
        author: "Tony Robbins",
        description: "How to take immediate control of your mental, emotional, physical and financial destiny.",
        category: "Motivation",
        genre: "Self-Help",
        language: "English",
        pages: 544,
        price: 699,
        discount: 19,
        stock: 65,
        publishedYear: 1991,
        publisher: "Free Press",
        salesCount: 320
    },
    "Personal development/You Can Win â€“ Shiv Khera.jpg": {
        title: "You Can Win",
        author: "Shiv Khera",
        description: "A step-by-step tool for top achievers. Learn how to develop a winning attitude and achieve success.",
        category: "Self-Help",
        genre: "Self-Help",
        language: "English",
        pages: 256,
        price: 399,
        discount: 16,
        stock: 92,
        publishedYear: 1998,
        publisher: "Macmillan",
        salesCount: 410
    },
    "Motivation & Success/Do It Today â€“ Darius Foroux.jpg": {
        title: "Do It Today",
        author: "Darius Foroux",
        description: "Overthrow procrastination, master productivity, and achieve more than you ever thought possible.",
        category: "Motivation",
        genre: "Self-Help",
        language: "English",
        pages: 200,
        price: 349,
        discount: 15,
        stock: 88,
        publishedYear: 2018,
        publisher: "Self Published",
        salesCount: 290
    },
    "Personal development/The Power of Your Subconscious Mind â€“ Joseph Murphy.webp": {
        title: "The Power of Your Subconscious Mind",
        author: "Joseph Murphy",
        description: "Unlock the secrets of your mind and transform your life through the power of your subconscious.",
        category: "Self-Help",
        genre: "Self-Help",
        language: "English",
        pages: 320,
        price: 449,
        discount: 13,
        stock: 75,
        publishedYear: 1963,
        publisher: "Prentice Hall",
        salesCount: 360
    },
    "Motivation & Success/Grit â€“ Angela Duckworth.jpg": {
        title: "Grit",
        author: "Angela Duckworth",
        description: "The Power of Passion and Perseverance. Discover the secret to success through grit and determination.",
        category: "Motivation",
        genre: "Self-Help",
        language: "English",
        pages: 353,
        price: 599,
        discount: 14,
        stock: 70,
        publishedYear: 2016,
        publisher: "Scribner",
        salesCount: 340
    },
    "Motivation & Success/Man's Search for Meaning â€“ Viktor Frankl.png": {
        title: "Man's Search for Meaning",
        author: "Viktor Frankl",
        description: "How to find purpose and meaning in life. A powerful and inspiring guide based on the author's experiences.",
        category: "Motivation",
        genre: "Self-Help",
        language: "English",
        pages: 165,
        price: 449,
        discount: 12,
        stock: 80,
        publishedYear: 1946,
        publisher: "Beacon Press",
        salesCount: 380
    },
    "Finance Management/Think and Grow Rich â€“ Napoleon Hill.jpg": {
        title: "Think and Grow Rich",
        author: "Napoleon Hill",
        description: "The classic guide to success that has helped millions achieve their dreams through the power of thought.",
        category: "Finance",
        genre: "Finance",
        language: "English",
        pages: 320,
        price: 449,
        discount: 18,
        stock: 90,
        publishedYear: 1937,
        publisher: "Ralston Society",
        salesCount: 380
    },
    "Finance Management/Rich Dad Poor Dad â€“ Robert Kiyosaki.jpg": {
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        description: "What the rich teach their kids about money that the poor and middle class do not.",
        category: "Finance",
        genre: "Finance",
        language: "English",
        pages: 336,
        price: 499,
        discount: 22,
        stock: 85,
        publishedYear: 1997,
        publisher: "Plata Publishing",
        salesCount: 420
    },
    "Finance Management/The Psychology of Money â€“ Morgan Housel.jpg": {
        title: "The Psychology of Money",
        author: "Morgan Housel",
        description: "Timeless lessons on wealth, greed, and happiness. How to think about money and make better financial decisions.",
        category: "Finance",
        genre: "Finance",
        language: "English",
        pages: 256,
        price: 549,
        discount: 16,
        stock: 70,
        publishedYear: 2020,
        publisher: "Harriman House",
        salesCount: 350
    },
    "Finance Management/Money Master the Game â€“ Tony Robbins.jpg": {
        title: "Money Master the Game",
        author: "Tony Robbins",
        description: "7 simple steps to financial freedom. Learn from the world's most successful investors.",
        category: "Finance",
        genre: "Finance",
        language: "English",
        pages: 688,
        price: 799,
        discount: 17,
        stock: 60,
        publishedYear: 2014,
        publisher: "Simon & Schuster",
        salesCount: 280
    },
    "Finance Management/The Richest Man in Babylon â€“ George S. Clason.jpg": {
        title: "The Richest Man in Babylon",
        author: "George S. Clason",
        description: "Ancient wisdom for modern times. The secrets of financial success told through parables.",
        category: "Finance",
        genre: "Finance",
        language: "English",
        pages: 144,
        price: 299,
        discount: 12,
        stock: 95,
        publishedYear: 1926,
        publisher: "Penguin Books",
        salesCount: 400
    },
    "Finance Management/The Millionaire Next Door â€“ Thomas J. Stanley.jpg": {
        title: "The Millionaire Next Door",
        author: "Thomas J. Stanley",
        description: "A practical guide to building wealth and maintaining financial independence.",
        category: "Finance",
        genre: "Finance",
        language: "English",
        pages: 352,
        price: 549,
        discount: 14,
        stock: 65,
        publishedYear: 1996,
        publisher: "Longstreet Press",
        salesCount: 330
    },
    "Business & Entrepreneurship/The Lean Startup â€“ Eric Ries.jpg": {
        title: "The Lean Startup",
        author: "Eric Ries",
        description: "How today's entrepreneurs use continuous innovation to create radically successful businesses.",
        category: "Business",
        genre: "Business",
        language: "English",
        pages: 336,
        price: 699,
        discount: 16,
        stock: 65,
        publishedYear: 2011,
        publisher: "Crown Business",
        salesCount: 380
    },
    "Business & Entrepreneurship/Zero to One â€“ Peter Thiel.jpg": {
        title: "Zero to One",
        author: "Peter Thiel",
        description: "Notes on startups, or how to build the future. Learn how to create something new and valuable.",
        category: "Business",
        genre: "Business",
        language: "English",
        pages: 224,
        price: 599,
        discount: 18,
        stock: 75,
        publishedYear: 2014,
        publisher: "Crown Business",
        salesCount: 360
    },
    "Business & Entrepreneurship/Start With Why â€“ Simon Sinek.png": {
        title: "Start With Why",
        author: "Simon Sinek",
        description: "How great leaders inspire everyone to take action. Discover your why and inspire others.",
        category: "Business",
        genre: "Business",
        language: "English",
        pages: 256,
        price: 599,
        discount: 15,
        stock: 82,
        publishedYear: 2009,
        publisher: "Portfolio",
        salesCount: 400
    },
    "Business & Entrepreneurship/The 4-Hour Workweek â€“ Tim Ferriss.png": {
        title: "The 4-Hour Workweek",
        author: "Tim Ferriss",
        description: "Escape 9-5, live anywhere, and join the new rich. A blueprint for living life on your own terms.",
        category: "Business",
        genre: "Business",
        language: "English",
        pages: 308,
        price: 649,
        discount: 19,
        stock: 70,
        publishedYear: 2007,
        publisher: "Crown",
        salesCount: 350
    },
    "Business & Entrepreneurship/Good to Great â€“ Jim Collins.jpg": {
        title: "Good to Great",
        author: "Jim Collins",
        description: "Why some companies make the leap and others don't. Based on extensive research and case studies.",
        category: "Business",
        genre: "Business",
        language: "English",
        pages: 320,
        price: 649,
        discount: 17,
        stock: 68,
        publishedYear: 2001,
        publisher: "HarperBusiness",
        salesCount: 370
    },
    "Business & Entrepreneurship/Rework â€“ Jason Fried.jpg": {
        title: "Rework",
        author: "Jason Fried",
        description: "Change the way you work forever. Practical wisdom for building successful businesses.",
        category: "Business",
        genre: "Business",
        language: "English",
        pages: 288,
        price: 549,
        discount: 15,
        stock: 72,
        publishedYear: 2010,
        publisher: "Crown Business",
        salesCount: 310
    },
    "Communication & Social Skills/Crucial Conversations â€“ Patterson et al..jpg": {
        title: "Crucial Conversations",
        author: "Patterson, Grenny, McMillan, Switzler",
        description: "Tools for talking when stakes are high. Master the skills of crucial conversations.",
        category: "Communication",
        genre: "Communication",
        language: "English",
        pages: 272,
        price: 549,
        discount: 14,
        stock: 78,
        publishedYear: 2002,
        publisher: "McGraw-Hill",
        salesCount: 330
    },
    "Communication & Social Skills/How to Win Friends and Influence People â€“ Dale Carnegie.webp": {
        title: "How to Win Friends and Influence People",
        author: "Dale Carnegie",
        description: "The classic guide to success in business and personal relationships. Timeless principles of human interaction.",
        category: "Communication",
        genre: "Communication",
        language: "English",
        pages: 288,
        price: 449,
        discount: 12,
        stock: 95,
        publishedYear: 1936,
        publisher: "Simon & Schuster",
        salesCount: 500,
        featured: true
    },
    "Communication & Social Skills/Never Split the Difference â€“ Chris Voss.png": {
        title: "Never Split the Difference",
        author: "Chris Voss",
        description: "Negotiating as if your life depended on it. Learn negotiation techniques from a former FBI hostage negotiator.",
        category: "Communication",
        genre: "Communication",
        language: "English",
        pages: 288,
        price: 649,
        discount: 17,
        stock: 68,
        publishedYear: 2016,
        publisher: "HarperBusiness",
        salesCount: 340
    },
    "Communication & Social Skills/Talk Like TED â€“ Carmine Gallo.jpg": {
        title: "Talk Like TED",
        author: "Carmine Gallo",
        description: "The 9 public-speaking secrets of the world's top minds. Learn to deliver powerful presentations.",
        category: "Communication",
        genre: "Communication",
        language: "English",
        pages: 288,
        price: 549,
        discount: 15,
        stock: 72,
        publishedYear: 2014,
        publisher: "St. Martin's Press",
        salesCount: 320
    },
    "Communication & Social Skills/Influence â€“ Robert Cialdini.jpg": {
        title: "Influence",
        author: "Robert Cialdini",
        description: "The Psychology of Persuasion. Discover the principles that guide human behavior and decision-making.",
        category: "Communication",
        genre: "Communication",
        language: "English",
        pages: 320,
        price: 599,
        discount: 16,
        stock: 75,
        publishedYear: 1984,
        publisher: "HarperBusiness",
        salesCount: 390
    },
    "Communication & Social Skills/The Art of Public Speaking â€“ Dale Carnegie.jpg": {
        title: "The Art of Public Speaking",
        author: "Dale Carnegie",
        description: "Master the art of public speaking and presentations. Build confidence and impact your audience.",
        category: "Communication",
        genre: "Communication",
        language: "English",
        pages: 432,
        price: 549,
        discount: 14,
        stock: 60,
        publishedYear: 1926,
        publisher: "Associated Press",
        salesCount: 280
    },
    "Psychology & Mindset/Emotional Intelligence â€“ Daniel Goleman.jpg": {
        title: "Emotional Intelligence",
        author: "Daniel Goleman",
        description: "Why it can matter more than IQ. Learn how emotional intelligence shapes our lives.",
        category: "Psychology",
        genre: "Psychology",
        language: "English",
        pages: 384,
        price: 649,
        discount: 18,
        stock: 68,
        publishedYear: 1995,
        publisher: "Bantam Books",
        salesCount: 340
    },
    "Psychology & Mindset/Mindset â€“ Carol Dweck.jpg": {
        title: "Mindset",
        author: "Carol Dweck",
        description: "The new psychology of success. How we can learn to fulfill our potential.",
        category: "Psychology",
        genre: "Psychology",
        language: "English",
        pages: 320,
        price: 549,
        discount: 20,
        stock: 72,
        publishedYear: 2006,
        publisher: "Random House",
        salesCount: 370
    },
    "Psychology & Mindset/Thinking, Fast and Slow â€“ Daniel Kahneman.jpg": {
        title: "Thinking, Fast and Slow",
        author: "Daniel Kahneman",
        description: "A groundbreaking tour of the mind and explains the two systems that drive the way we think.",
        category: "Psychology",
        genre: "Psychology",
        language: "English",
        pages: 499,
        price: 699,
        discount: 17,
        stock: 58,
        publishedYear: 2011,
        publisher: "Farrar, Straus and Giroux",
        salesCount: 390
    },
    "Psychology & Mindset/Games People Play â€“ Eric Berne.jpg": {
        title: "Games People Play",
        author: "Eric Berne",
        description: "The Psychology of Human Relationships. Understand the games people play and break free.",
        category: "Psychology",
        genre: "Psychology",
        language: "English",
        pages: 352,
        price: 449,
        discount: 15,
        stock: 55,
        publishedYear: 1964,
        publisher: "Grove Press",
        salesCount: 270
    },
    "Psychology & Mindset/Predictably Irrational â€“ Dan Ariely.jpg": {
        title: "Predictably Irrational",
        author: "Dan Ariely",
        description: "The Hidden Forces That Shape Our Decisions. Discover how irrationality influences your choices.",
        category: "Psychology",
        genre: "Psychology",
        language: "English",
        pages: 384,
        price: 599,
        discount: 16,
        stock: 65,
        publishedYear: 2008,
        publisher: "Harper",
        salesCount: 320
    },
    "Psychology & Mindset/The Power of Habit â€“ Charles Duhigg.jpg": {
        title: "The Power of Habit",
        author: "Charles Duhigg",
        description: "Why We Do What We Do in Life and Business. Learn to change habits and transform your life.",
        category: "Psychology",
        genre: "Psychology",
        language: "English",
        pages: 416,
        price: 649,
        discount: 18,
        stock: 70,
        publishedYear: 2012,
        publisher: "Random House",
        salesCount: 380
    },
    "Academic/Artificial Intelligence-A Modern Approach â€“ Stuart Russell.jpg": {
        title: "Artificial Intelligence - A Modern Approach",
        author: "Stuart Russell",
        description: "Comprehensive textbook on artificial intelligence. The leading book in the field.",
        category: "Academic",
        genre: "Technology",
        language: "English",
        pages: 1152,
        price: 1499,
        discount: 10,
        stock: 20,
        publishedYear: 2020,
        publisher: "Pearson",
        salesCount: 150
    },
    "Academic/Introduction to Algorithms â€“ Cormen et al..jpg": {
        title: "Introduction to Algorithms",
        author: "Cormen, Leiserson, Rivest, Stein",
        description: "The most comprehensive textbook on algorithms. Essential for computer scientists.",
        category: "Academic",
        genre: "Computer Science",
        language: "English",
        pages: 1312,
        price: 1399,
        discount: 12,
        stock: 15,
        publishedYear: 2009,
        publisher: "MIT Press",
        salesCount: 180
    },
    "Academic/Database System Concepts â€“ Silberschatz.jpg": {
        title: "Database System Concepts",
        author: "Silberschatz",
        description: "Learn about database systems from the foundational concepts to advanced topics.",
        category: "Academic",
        genre: "Technology",
        language: "English",
        pages: 1368,
        price: 1299,
        discount: 11,
        stock: 18,
        publishedYear: 2011,
        publisher: "McGraw-Hill",
        salesCount: 140
    },
    "Academic/Computer Networks â€“ Andrew S. Tanenbaum.jpg": {
        title: "Computer Networks",
        author: "Andrew S. Tanenbaum",
        description: "Comprehensive introduction to computer networks. Perfect for understanding network protocols.",
        category: "Academic",
        genre: "Technology",
        language: "English",
        pages: 960,
        price: 1199,
        discount: 13,
        stock: 22,
        publishedYear: 2021,
        publisher: "Pearson",
        salesCount: 120
    },
    "Academic/Operating System Concepts â€“ Galvin.jpg": {
        title: "Operating System Concepts",
        author: "Galvin",
        description: "The leading textbook on operating systems. Learn how operating systems work.",
        category: "Academic",
        genre: "Technology",
        language: "English",
        pages: 1024,
        price: 1299,
        discount: 11,
        stock: 16,
        publishedYear: 2018,
        publisher: "Wiley",
        salesCount: 130
    },
    "Academic/Software Engineering â€“ Ian Sommerville.jpg": {
        title: "Software Engineering",
        author: "Ian Sommerville",
        description: "A comprehensive introduction to software engineering. Covers design, development, and testing.",
        category: "Academic",
        genre: "Technology",
        language: "English",
        pages: 816,
        price: 1099,
        discount: 14,
        stock: 25,
        publishedYear: 2015,
        publisher: "Pearson",
        salesCount: 160
    },
    "Biograhy/Can't Hurt Me â€“ David Goggins.jpg": {
        title: "Can't Hurt Me",
        author: "David Goggins",
        description: "Master your mind and defy the odds. The inspiring story of a Navy SEAL who overcame incredible challenges.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 364,
        price: 599,
        discount: 14,
        stock: 80,
        publishedYear: 2018,
        publisher: "Lioncrest Publishing",
        salesCount: 380
    },
    "Biograhy/Becoming â€“ Michelle Obama.jpg": {
        title: "Becoming",
        author: "Michelle Obama",
        description: "A memoir of Michelle Obama's life journey from childhood to becoming the First Lady.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 526,
        price: 649,
        discount: 16,
        stock: 70,
        publishedYear: 2018,
        publisher: "Crown",
        salesCount: 440
    },
    "Biograhy/Elon Musk â€“ Ashlee Vance.jpg": {
        title: "Elon Musk",
        author: "Ashlee Vance",
        description: "Tesla, SpaceX, and the Quest for a Fantastic Future. The authorized biography of Elon Musk.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 662,
        price: 699,
        discount: 15,
        stock: 65,
        publishedYear: 2015,
        publisher: "Ecco",
        salesCount: 420
    },
    "Biograhy/Steve Jobs â€“ Walter Isaacson.jpg": {
        title: "Steve Jobs",
        author: "Walter Isaacson",
        description: "The exclusive biography of the Apple founder. A comprehensive look at his life and legacy.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 656,
        price: 649,
        discount: 17,
        stock: 75,
        publishedYear: 2011,
        publisher: "Simon & Schuster",
        salesCount: 480,
        featured: true
    },
    "Biograhy/Long Walk to Freedom â€“ Nelson Mandela.webp": {
        title: "Long Walk to Freedom",
        author: "Nelson Mandela",
        description: "The autobiography of Nelson Mandela. His journey from prisoner to president.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 558,
        price: 549,
        discount: 18,
        stock: 60,
        publishedYear: 1994,
        publisher: "Little, Brown",
        salesCount: 360
    },
    "Biograhy/Wings of Fire â€“ A.P.J. Abdul Kalam.jpg": {
        title: "Wings of Fire",
        author: "A.P.J. Abdul Kalam",
        description: "An Autobiography. The story of India's missile scientist and former president.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 300,
        price: 399,
        discount: 12,
        stock: 85,
        publishedYear: 1999,
        publisher: "Universities Press",
        salesCount: 350
    },
    "Biograhy/The Diary of a Young Girl â€“ Anne Frank.jpg": {
        title: "The Diary of a Young Girl",
        author: "Anne Frank",
        description: "The famous diary of a teenage girl in hiding during the Holocaust.",
        category: "Biography",
        genre: "Biography",
        language: "English",
        pages: 336,
        price: 449,
        discount: 13,
        stock: 70,
        publishedYear: 1947,
        publisher: "Doubleday",
        salesCount: 400
    },
    "Fiction/1984 â€“ George Orwell.jpg": {
        title: "1984",
        author: "George Orwell",
        description: "A dystopian novel about totalitarianism. A powerful critique of oppressive governments.",
        category: "Fiction",
        genre: "Dystopian",
        language: "English",
        pages: 328,
        price: 499,
        discount: 15,
        stock: 75,
        publishedYear: 1949,
        publisher: "Secker & Warburg",
        salesCount: 450
    },
    "Fiction/Harry Potter and the Philosopher's Stone â€“ J.K. Rowling.jpg": {
        title: "Harry Potter and the Philosopher's Stone",
        author: "J.K. Rowling",
        description: "The first book in the Harry Potter series. A magical journey into the wizarding world.",
        category: "Fiction",
        genre: "Fantasy",
        language: "English",
        pages: 309,
        price: 449,
        discount: 14,
        stock: 100,
        publishedYear: 1998,
        publisher: "Bloomsbury",
        salesCount: 520,
        featured: true
    },
    "Fiction/The Da Vinci Code â€“ Dan Brown.jpg": {
        title: "The Da Vinci Code",
        author: "Dan Brown",
        description: "A mystery thriller involving Leonardo da Vinci and religious history.",
        category: "Fiction",
        genre: "Thriller",
        language: "English",
        pages: 489,
        price: 549,
        discount: 16,
        stock: 80,
        publishedYear: 2003,
        publisher: "Doubleday",
        salesCount: 480
    },
    "Fiction/The Hobbit â€“ J.R.R. Tolkien.jpg": {
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        description: "A fantasy adventure about a hobbit's unexpected journey. A classic of the fantasy genre.",
        category: "Fiction",
        genre: "Fantasy",
        language: "English",
        pages: 310,
        price: 499,
        discount: 13,
        stock: 70,
        publishedYear: 1937,
        publisher: "George Allen & Unwin",
        salesCount: 410
    },
    "Fiction/The Hunger Games â€“ Suzanne Collins.jpg": {
        title: "The Hunger Games",
        author: "Suzanne Collins",
        description: "A dystopian novel about survival and rebellion. Young adult fiction with depth.",
        category: "Fiction",
        genre: "Dystopian",
        language: "English",
        pages: 374,
        price: 499,
        discount: 17,
        stock: 85,
        publishedYear: 2008,
        publisher: "Scholastic",
        salesCount: 490
    },
    "Fiction/The Lord of the Rings â€“ J.R.R. Tolkien.jpg": {
        title: "The Lord of the Rings",
        author: "J.R.R. Tolkien",
        description: "An epic fantasy trilogy. One of the greatest fantasy novels ever written.",
        category: "Fiction",
        genre: "Fantasy",
        language: "English",
        pages: 1178,
        price: 799,
        discount: 18,
        stock: 60,
        publishedYear: 1954,
        publisher: "George Allen & Unwin",
        salesCount: 500,
        featured: true
    },
    "Novel/The Alchemist â€“ Paulo Coelho.jpg": {
        title: "The Alchemist",
        author: "Paulo Coelho",
        description: "A philosophical novel about a young Andalusian shepherd who travels to the pyramids of Egypt in search of a treasure.",
        category: "Novel",
        genre: "Philosophical Fiction",
        language: "English",
        pages: 163,
        price: 399,
        discount: 19,
        stock: 80,
        publishedYear: 1988,
        publisher: "HarperOne",
        salesCount: 400,
        featured: true
    },
    "Novel/A Thousand Splendid Suns â€“ Khaled Hosseini.jpg": {
        title: "A Thousand Splendid Suns",
        author: "Khaled Hosseini",
        description: "A powerful story of two Afghan women from different generations.",
        category: "Novel",
        genre: "Literary Fiction",
        language: "English",
        pages: 490,
        price: 549,
        discount: 15,
        stock: 65,
        publishedYear: 2007,
        publisher: "Riverhead",
        salesCount: 380
    },
    "Novel/The Kite Runner â€“ Khaled Hosseini.jpg": {
        title: "The Kite Runner",
        author: "Khaled Hosseini",
        description: "A novel about redemption and friendship set in Afghanistan.",
        category: "Novel",
        genre: "Literary Fiction",
        language: "English",
        pages: 372,
        price: 499,
        discount: 16,
        stock: 75,
        publishedYear: 2003,
        publisher: "Riverhead",
        salesCount: 450
    },
    "Novel/Life of Pi â€“ Yann Martel.jpg": {
        title: "Life of Pi",
        author: "Yann Martel",
        description: "A spiritual odyssey about a young man's journey on the Pacific Ocean.",
        category: "Novel",
        genre: "Literary Fiction",
        language: "English",
        pages: 460,
        price: 549,
        discount: 14,
        stock: 70,
        publishedYear: 2001,
        publisher: "Knopf",
        salesCount: 420
    },
    "Novel/The Old Man and the Sea â€“ Ernest Hemingway.jpg": {
        title: "The Old Man and the Sea",
        author: "Ernest Hemingway",
        description: "A novella about an old fisherman's struggle against nature.",
        category: "Novel",
        genre: "Literary Fiction",
        language: "English",
        pages: 96,
        price: 349,
        discount: 12,
        stock: 90,
        publishedYear: 1952,
        publisher: "Scribner",
        salesCount: 380
    },
    "Novel/To Kill a Mockingbird â€“ Harper Lee.jpg": {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        description: "A classic American novel about racial injustice and moral growth.",
        category: "Novel",
        genre: "Literary Fiction",
        language: "English",
        pages: 324,
        price: 449,
        discount: 15,
        stock: 85,
        publishedYear: 1960,
        publisher: "J. B. Lippincott",
        salesCount: 470,
        featured: true
    },
    "Romance/Pride and Prejudice â€“ Jane Austen.jpg": {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        description: "A classic romantic novel about Elizabeth Bennet and Mr. Darcy.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 279,
        price: 449,
        discount: 12,
        stock: 80,
        publishedYear: 1813,
        publisher: "T. Egerton",
        salesCount: 450
    },
    "Romance/Romeo and Juliet â€“ William Shakespeare.jpg": {
        title: "Romeo and Juliet",
        author: "William Shakespeare",
        description: "The tragic tale of two star-crossed lovers. Shakespeare's most famous tragedy.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 288,
        price: 399,
        discount: 13,
        stock: 75,
        publishedYear: 1594,
        publisher: "Various",
        salesCount: 400
    },
    "Romance/Me Before You â€“ Jojo Moyes.jpg": {
        title: "Me Before You",
        author: "Jojo Moyes",
        description: "A modern romance about a caregiver and a wealthy man with quadriplegia.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 369,
        price: 499,
        discount: 14,
        stock: 70,
        publishedYear: 2012,
        publisher: "Penguin",
        salesCount: 420
    },
    "Romance/It Ends With Us â€“ Colleen Hoover.jpg": {
        title: "It Ends With Us",
        author: "Colleen Hoover",
        description: "A powerful story about breaking the cycle of domestic violence.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 384,
        price: 549,
        discount: 15,
        stock: 90,
        publishedYear: 2016,
        publisher: "Atria Books",
        salesCount: 510,
        featured: true
    },
    "Romance/It Starts With Us â€“ Colleen Hoover.jpg": {
        title: "It Starts With Us",
        author: "Colleen Hoover",
        description: "The sequel to It Ends With Us. The continuing story of Lily and Ryle.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 320,
        price: 549,
        discount: 16,
        stock: 75,
        publishedYear: 2022,
        publisher: "Atria Books",
        salesCount: 380
    },
    "Romance/Love & Other Words â€“ Christina Lauren.jpg": {
        title: "Love & Other Words",
        author: "Christina Lauren",
        description: "A contemporary romance about rekindling an old love.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 400,
        price: 549,
        discount: 14,
        stock: 68,
        publishedYear: 2018,
        publisher: "Simon & Schuster",
        salesCount: 340
    },
    "Romance/The Fault in Our Stars â€“ John Green.jpg": {
        title: "The Fault in Our Stars",
        author: "John Green",
        description: "A touching story of two teenagers with cancer who fall in love.",
        category: "Romance",
        genre: "Romance",
        language: "English",
        pages: 313,
        price: 449,
        discount: 15,
        stock: 85,
        publishedYear: 2012,
        publisher: "Penguin",
        salesCount: 480,
        featured: true
    }
};

async function seedBooks() {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore';
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        // Clear existing books
        await Book.deleteMany({});
        console.log('Cleared existing books');

        // Get images directory
        const imagesDir = path.join(__dirname, '../public/images/books');

        // Collect all image files recursively and index by normalized basename
        const exts = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
        const allFiles = [];
        const walk = (dir) => {
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                const full = path.join(dir, entry.name);
                if (entry.isDirectory()) walk(full);
                else if (exts.has(path.extname(entry.name).toLowerCase())) allFiles.push(full);
            }
        };
        walk(imagesDir);

        const normalize = (s) => {
            return s
                // Fix common mojibake from mis-decoded UTF-8 (Windows console/file issues)
                .replace(/â€“|–|—/g, '-')
                .replace(/â€™|’|‘/g, "'")
                .replace(/â€œ|â€|“|”/g, '"')
                .replace(/\u00A0/g, ' ')
                // Collapse whitespace and standardize case
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();
        };

        const nameIndex = new Map();
        for (const f of allFiles) {
            const rel = path.relative(imagesDir, f);
            const base = path.basename(f);
            nameIndex.set(normalize(base), rel);
        }
        console.log(`Indexed ${allFiles.length} image files from /public/images/books`);

        // Create books array with actual images
        const books = [];
        let foundCount = 0;
        let missingCount = 0;

        for (const [imageName, bookData] of Object.entries(bookImageMap)) {
            const baseCandidate = path.basename(imageName);
            const normalizedCandidate = normalize(baseCandidate);
            const matchedRel = nameIndex.get(normalizedCandidate);

            let finalImagePath;
            if (matchedRel) {
                // Use the matched relative path and convert backslashes to slashes for URLs
                finalImagePath = `/images/books/${matchedRel.replace(/\\/g, '/')}`;
                foundCount++;
            } else {
                console.log(`⚠️  Warning: Image not found: ${imageName}`);
                finalImagePath = `https://via.placeholder.com/300x400/6366f1/ffffff?text=${encodeURIComponent(bookData.title)}`;
                missingCount++;
            }

            books.push({
                ...bookData,
                image: finalImagePath,
            });
        }

        // Insert books
        const inserted = await Book.insertMany(books);
        console.log(`\nâœ… Successfully inserted ${inserted.length} books with images`);
        console.log(`ðŸ“· Found: ${foundCount} images | âš ï¸  Missing: ${missingCount} images`);
        console.log('ðŸŽ‰ Books are now visible on your website!');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding books:', error);
        process.exit(1);
    }
}

seedBooks();


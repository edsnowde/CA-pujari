// Run this script in a Node.js environment with Firebase Admin SDK configured, or use the Firebase Console to add these documents manually.
// This is a sample seeding script for Firestore (community_comments collection)

const sampleComments = [
  {
    title: "How to Read Candlestick Charts Like a Pro",
    excerpt: "Master the art of reading candlestick patterns and identify trading opportunities with confidence.",
    category: "Technical Analysis",
    author: "Shobha Pujari",
    date: "January 10, 2026",
  },
  {
    title: "Overcoming Trading Fear: A Beginner's Guide",
    excerpt: "Fear is natural in trading. Learn practical strategies to manage emotions and make rational decisions.",
    category: "Market Psychology",
    author: "Shobha Pujari",
    date: "January 8, 2026",
  },
  {
    title: "Why Most Beginners Fail in Trading",
    excerpt: "Common mistakes that prevent beginners from succeeding and how to avoid them in your trading journey.",
    category: "Trading Basics",
    author: "Shobha Pujari",
    date: "January 5, 2026",
  },
  {
    title: "My First Trade Experience",
    excerpt: "I was nervous but learned a lot from my first trade. Sharing my journey for new traders!",
    category: "Trading Basics",
    author: "Amit Kumar",
    date: "January 15, 2026",
  },
  {
    title: "How I Overcame Losses",
    excerpt: "Losses are part of trading. Here’s how I bounced back and improved my strategy.",
    category: "Market Psychology",
    author: "Priya Singh",
    date: "January 12, 2026",
  },
  {
    title: "Best Indicators for Beginners",
    excerpt: "Sharing some indicators that helped me as a beginner. Hope it helps others!",
    category: "Technical Analysis",
    author: "Rahul Mehta",
    date: "January 11, 2026",
  }
]

// Instructions:
// 1. Open Firebase Console > Firestore Database > community_comments collection.
// 2. Add each object above as a new document.
// 3. Make sure fields: title, excerpt, category, author, date are present.

// If you want to automate, use Firebase Admin SDK in Node.js:
// const admin = require('firebase-admin');
// admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
// const db = admin.firestore();
// sampleComments.forEach(async (comment) => { await db.collection('community_comments').add(comment); });

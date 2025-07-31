// check_env.js
require('dotenv').config();

console.log('--- Environment Variables Check ---');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Loaded' : 'NOT LOADED');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Loaded' : 'NOT LOADED');
console.log('FIREBASE_SERVICE_ACCOUNT_KEY:', process.env.FIREBASE_SERVICE_ACCOUNT_KEY ? 'Loaded' : 'NOT LOADED');

if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
        const parsedKey = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        console.log('FIREBASE_SERVICE_ACCOUNT_KEY is valid JSON.');
        // You can inspect a part of it to be sure, e.g.
        // console.log('Project ID from key:', parsedKey.project_id);
    } catch (e) {
        console.error('FIREBASE_SERVICE_ACCOUNT_KEY is NOT valid JSON:', e.message);
    }
} else {
    console.log('FIREBASE_SERVICE_ACCOUNT_KEY is empty or not found.');
}

console.log('---------------------------------');            



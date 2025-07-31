 // server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb'); // Keep if you use ObjectId directly here
const admin = require('firebase-admin');
const { getFirestore } = require('firebase-admin/firestore');

// IMPORTANT: Load environment variables from .env file.
// This must be called early to ensure process.env has the variables.
require('dotenv').config();

// Import the database connection function from db.js
// Ensure db.js is in the same directory or adjust the path accordingly.
const connectToDatabase = require('./db');

const app = express();
// Use the PORT from environment variables, or default to 3003
const PORT = process.env.PORT || 3003;

let firebaseAdminApp; // Variable to hold the Firebase Admin app instance
let adminDb; // Variable to hold the Admin SDK's Firestore instance

// Initialize Firebase Admin SDK using environment variable for security.
// This prevents sensitive serviceAccountKey.json from being committed to Git.
try {
    const firebaseServiceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (!firebaseServiceAccountKey) {
        // Log an error and exit if the environment variable is not set.
        // This is a critical configuration error.
        console.error("Error: FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.");
        console.error("Please ensure it's defined in your .env file or deployment environment.");
        process.exit(1); // Exit the process as Firebase Admin SDK cannot be initialized
    }

    // Parse the JSON string from the environment variable
    const serviceAccount = JSON.parse(firebaseServiceAccountKey);

    firebaseAdminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    adminDb = getFirestore(firebaseAdminApp); // Get the Firestore instance from the Admin SDK
    console.log("Firebase Admin SDK initialized successfully.");
    console.log("Firestore Admin client initialized successfully.");
} catch (error) {
    console.error("Firebase Admin SDK initialization error:", error.message);
    console.error("Ensure FIREBASE_SERVICE_ACCOUNT_KEY is a valid JSON string in your environment variables.");
    process.exit(1); // Exit if Firebase Admin SDK fails to initialize
}

// Define appId here (consistent with your Firebase project ID for client-side)
const appId = 'opp4you-app';

// --- Middleware ---
// Enable CORS for all routes. In production, consider restricting to specific origins.
app.use(cors());
// Increase the payload limit for JSON and URL-encoded bodies
// This is necessary because base64 encoded images can be quite large.
// '50mb' is a common starting point, adjust as needed.
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files (uncomment and configure if your frontend is served from this backend)
// app.use(express.static(path.join(__dirname, 'public')));

// --- API Routes ---

// Middleware to verify Firebase ID Token and check admin status
// This will protect all routes that use it
async function verifyAdminToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized: No token provided.' });
    }

    const idToken = authHeader.split('Bearer ')[1];

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        // Check if the user has the 'admin' custom claim
        if (decodedToken.admin === true) {
            req.user = decodedToken; // Attach decoded token to request
            next(); // Proceed to the route handler
        } else {
            res.status(403).json({ message: 'Forbidden: Not an admin.' });
        }
    } catch (error) {
        console.error('Error verifying Firebase ID token:', error);
        res.status(401).json({ message: 'Unauthorized: Invalid or expired token.' });
    }
}


// --- Job Management Routes ---

// Get all jobs with filtering capabilities
app.get('/api/jobs', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const jobsCollection = db.collection('jobs');
        const { query, location, category, type, salaryRange } = req.query;
        const filter = {};

        // Text search across multiple fields (title, company, description)
        if (query) {
            filter.$or = [
                { title: { $regex: query, $options: 'i' } },
                { company: { $regex: query, $options: 'i' } },
                { description: { $regex: query, $options: 'i' } }
            ];
        }

        // Specific filters
        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }
        if (category) {
            filter.category = { $regex: category, $options: 'i' };
        }
        if (type) {
            filter.type = { $regex: type, $options: 'i' };
        }
        if (salaryRange) {
            filter.salaryRange = { $regex: salaryRange, $options: 'i' };
        }

        const jobs = await jobsCollection.find(filter).toArray();
        res.json(jobs);
    } catch (error) {
        console.error('Error fetching jobs:', error);
        res.status(500).json({ message: 'Failed to fetch jobs.', error: error.message });
    }
});

// Get a single job by ID
app.get('/api/jobs/:id', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const jobsCollection = db.collection('jobs');
        const job = await jobsCollection.findOne({ _id: new ObjectId(req.params.id) });
        if (!job) {
            return res.status(404).json({ message: 'Job not found.' });
        }
        res.json(job);
    } catch (error) {
        console.error('Error fetching job by ID:', error);
        res.status(500).json({ message: 'Failed to fetch job.', error: error.message });
    }
});

// Add a new job (Admin only)
app.post('/api/jobs', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const jobsCollection = db.collection('jobs');
        const newJob = req.body;

        // Basic validation
        if (!newJob.title || !newJob.company || !newJob.location || !newJob.category || !newJob.type || !newJob.description || !newJob.link) {
            return res.status(400).json({ message: 'Missing required job fields.' });
        }
        // Add timestamp for new jobs
        newJob.createdAt = new Date();
        newJob.updatedAt = new Date();

        const result = await jobsCollection.insertOne(newJob);
        res.status(201).json({ message: 'Job added successfully', jobId: result.insertedId });
    } catch (error) {
        console.error('Error adding job:', error);
        res.status(500).json({ message: 'Failed to add job.', error: error.message });
    }
});

// Update an existing job (Admin only)
app.put('/api/jobs/:id', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const jobsCollection = db.collection('jobs');
        const updatedJob = req.body;
        const jobId = req.params.id;

        // Basic validation
        if (!updatedJob.title || !updatedJob.company || !updatedJob.location || !updatedJob.category || !updatedJob.type || !updatedJob.description || !updatedJob.link) {
            return res.status(400).json({ message: 'Missing required job fields for update.' });
        }
        updatedJob.updatedAt = new Date(); // Update timestamp

        const result = await jobsCollection.updateOne(
            { _id: new ObjectId(jobId) },
            { $set: updatedJob }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Job not found.' });
        }
        res.json({ message: 'Job updated successfully' });
    } catch (error) {
        console.error('Error updating job:', error);
        res.status(500).json({ message: 'Failed to update job.', error: error.message });
    }
});

// Delete a job (Admin only)
app.delete('/api/jobs/:id', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const jobsCollection = db.collection('jobs');
        const jobId = req.params.id;

        const result = await jobsCollection.deleteOne({ _id: new ObjectId(jobId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Job not found.' });
        }
        res.json({ message: 'Job deleted successfully' });
    } catch (error) {
        console.error('Error deleting job:', error);
        res.status(500).json({ message: 'Failed to delete job.', error: error.message });
    }
});


// --- Training Management Routes ---

// Get all trainings with filtering capabilities
app.get('/api/trainings', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const trainingsCollection = db.collection('trainings');
        const { query, category, level, mode } = req.query;
        const filter = {};

        // Text search across multiple fields (title, provider, description)
        if (query) {
            filter.$or = [
                { title: { $regex: query, $options: 'i' } },
                { provider: { $regex: query, $options: 'i' } },
                { description: { $regex: query, $options: 'i' } }
            ];
        }

        // Specific filters
        if (category) {
            filter.category = { $regex: category, $options: 'i' };
        }
        if (level) {
            filter.level = { $regex: level, $options: 'i' };
        }
        if (mode) {
            filter.mode = { $regex: mode, $options: 'i' };
        }

        const trainings = await trainingsCollection.find(filter).toArray();
        res.json(trainings);
    } catch (error) {
        console.error('Error fetching trainings:', error);
        res.status(500).json({ message: 'Failed to fetch trainings.', error: error.message });
    }
});

// Get a single training by ID
app.get('/api/trainings/:id', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const trainingsCollection = db.collection('trainings');
        const training = await trainingsCollection.findOne({ _id: new ObjectId(req.params.id) });
        if (!training) {
            return res.status(404).json({ message: 'Training not found.' });
        }
        res.json(training);
    } catch (error) {
        console.error('Error fetching training by ID:', error);
        res.status(500).json({ message: 'Failed to fetch training.', error: error.message });
    }
});

// Add a new training (Admin only)
app.post('/api/trainings', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const trainingsCollection = db.collection('trainings');
        const newTraining = req.body;

        // Basic validation - now includes start, duration, and mode
        if (!newTraining.title || !newTraining.provider || !newTraining.category || !newTraining.level || !newTraining.description || !newTraining.link || !newTraining.start || !newTraining.duration || !newTraining.mode) {
            return res.status(400).json({ message: 'Missing required training fields (title, provider, category, level, description, link, start, duration, mode).' });
        }
        newTraining.createdAt = new Date();
        newTraining.updatedAt = new Date();
        newTraining.enrolled = "50+"; // Initialize enrolled count to "50+" as requested

        const result = await trainingsCollection.insertOne(newTraining);
        res.status(201).json({ message: 'Training added successfully', trainingId: result.insertedId });
    } catch (error) {
        console.error('Error adding training:', error);
        res.status(500).json({ message: 'Failed to add training.', error: error.message });
    }
});

// Update an existing training (Admin only)
app.put('/api/trainings/:id', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const trainingsCollection = db.collection('trainings');
        const updatedTraining = req.body;
        const trainingId = req.params.id;

        // Basic validation - now includes start, duration, and mode
        if (!updatedTraining.title || !updatedTraining.provider || !updatedTraining.category || !updatedTraining.level || !updatedTraining.description || !updatedTraining.link || !updatedTraining.start || !updatedTraining.duration || !updatedTraining.mode) {
            return res.status(400).json({ message: 'Missing required training fields for update.' });
        }
        updatedTraining.updatedAt = new Date();

        // Ensure 'enrolled' count is not directly updated from frontend unless specific logic is added
        // If it's sent, we can choose to ignore it or validate it. For now, it's not in validation.
        // If you want to allow updating `enrolled` from admin, remove it from the `if` condition above.

        const result = await trainingsCollection.updateOne(
            { _id: new ObjectId(trainingId) },
            { $set: updatedTraining }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Training not found.' });
        }
        res.json({ message: 'Training updated successfully' });
    } catch (error) {
        console.error('Error updating training:', error);
        res.status(500).json({ message: 'Failed to update training.', error: error.message });
    }
});

// Delete a training (Admin only)
app.delete('/api/trainings/:id', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const trainingsCollection = db.collection('trainings');
        const trainingId = req.params.id;

        const result = await trainingsCollection.deleteOne({ _id: new ObjectId(trainingId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Training not found.' });
        }
        res.json({ message: 'Training deleted successfully' });
    } catch (error) {
        console.error('Error deleting training:', error);
        res.status(500).json({ message: 'Failed to delete training.', error: error.message });
    }
});


// --- Company Management Routes ---

// Get all companies
app.get('/api/companies', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const companiesCollection = db.collection('companies'); // Ensure this matches your MongoDB collection name
        const companies = await companiesCollection.find({}).toArray();
        res.json(companies);
    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({ message: 'Failed to fetch companies.', error: error.message });
    }
});

// Get a single company by ID
app.get('/api/companies/:id', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const companiesCollection = db.collection('companies');
        const company = await companiesCollection.findOne({ _id: new ObjectId(req.params.id) });
        if (!company) {
            return res.status(404).json({ message: 'Company not found.' });
        }
        res.json(company);
    } catch (error) {
        console.error('Error fetching company by ID:', error);
        res.status(500).json({ message: 'Failed to fetch company.', error: error.message });
    }
});

// Add a new company (Admin only)
app.post('/api/companies', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const companiesCollection = db.collection('companies');
        const newCompany = req.body;

        if (!newCompany.name || !newCompany.industry || !newCompany.location || !newCompany.description || !newCompany.website) {
            return res.status(400).json({ message: 'Missing required company fields.' });
        }
        newCompany.createdAt = new Date();
        newCompany.updatedAt = new Date();

        const result = await companiesCollection.insertOne(newCompany);
        res.status(201).json({ message: 'Company added successfully', companyId: result.insertedId });
    } catch (error) {
        console.error('Error adding company:', error);
        res.status(500).json({ message: 'Failed to add company.', error: error.message });
    }
});

// Update an existing company (Admin only)
app.put('/api/companies/:id', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const companiesCollection = db.collection('companies');
        const updatedCompany = req.body;
        const companyId = req.params.id;

        if (!updatedCompany.name || !updatedCompany.industry || !updatedCompany.location || !updatedCompany.description || !updatedCompany.website) {
            return res.status(400).json({ message: 'Missing required company fields for update.' });
        }
        updatedCompany.updatedAt = new Date();

        const result = await companiesCollection.updateOne(
            { _id: new ObjectId(companyId) },
            { $set: updatedCompany }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Company not found.' });
        }
        res.json({ message: 'Company updated successfully' });
    } catch (error) {
        console.error('Error updating company:', error);
        res.status(500).json({ message: 'Failed to update company.', error: error.message });
    }
});

// Delete a company (Admin only)
app.delete('/api/companies/:id', verifyAdminToken, async (req, res) => {
    try {
        const db = await connectToDatabase();
        const companiesCollection = db.collection('companies');
        const companyId = req.params.id;

        const result = await companiesCollection.deleteOne({ _id: new ObjectId(companyId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Company not found.' });
        }
        res.json({ message: 'Company deleted successfully' });
    } catch (error) {
        console.error('Error deleting company:', error);
        res.status(500).json({ message: 'Failed to delete company.', error: error.message });
    }
});

// --- New API routes for Newsletter and Contact Forms ---

// Handle Newsletter Subscription
app.post('/api/newsletter', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const newsletterCollection = db.collection('newsletter_subscribers');
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email is required for newsletter subscription.' });
        }

        // Check if email already exists
        const existingSubscriber = await newsletterCollection.findOne({ email: email });
        if (existingSubscriber) {
            return res.status(409).json({ message: 'Email already subscribed to newsletter.' });
        }

        const result = await newsletterCollection.insertOne({
            email,
            subscribedAt: new Date()
        });
        res.status(201).json({ message: 'Successfully subscribed to newsletter!', subscriberId: result.insertedId });
    } catch (error) {
        console.error('Error subscribing to newsletter:', error);
        res.status(500).json({ message: 'Failed to subscribe to newsletter.', error: error.message });
    }
});

// Handle Contact Form Submission
app.post('/api/contact', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const contactMessagesCollection = db.collection('contact_messages');
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email, and message are required for contact form submission.' });
        }

        const result = await contactMessagesCollection.insertOne({
            name,
            email,
            message,
            submittedAt: new Date()
        });
        res.status(201).json({ message: 'Your message has been sent successfully!', messageId: result.insertedId });
    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({ message: 'Failed to submit contact form.', error: error.message });
    }
});


// --- Error Handling Middleware ---

// Catch-all for routes not found (404)
app.use((req, res, next) => {
    res.status(404).json({ message: "API endpoint not found." });
});

// Global error handler for unhandled errors
app.use((err, req, res, next) => {
    console.error(err.stack); // Log the full error stack for debugging

    // Check if headers have already been sent to avoid errors
    if (res.headersSent) {
        return next(err); // Pass to default Express error handler if headers are already sent
    }

    // Send a generic 500 Internal Server Error response
    res.status(500).json({ message: "An unexpected server error occurred.", error: err.message });
});


// --- Server Startup Function ---
// This async function ensures that the database connection is established
// before the Express server starts listening for requests.
async function startServer() {
    try {
        // Attempt to connect to the database. If this fails, the server won't start.
        await connectToDatabase();
        
        // If database connection is successful, start the Express server
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server due to a critical error during initialization:', error.message);
        // Exit the process if the server cannot start due to a core dependency failure (like DB)
        process.exit(1);
    }
}

// Call the server startup function
startServer();

// --- Process Event H andlers for Robustness ---

// Handle uncaught exceptions (synchronous errors not caught by try/catch)
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err.message, err.stack);
    process.exit(1); // Exit the process after logging
});

// Handle unhandled promise rejections (asynchronous errors not caught by .catch())
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1); // Exit the process after logging
});

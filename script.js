 // Import Firebase SDKs from CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, addDoc, query, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDGpwl1i_3pY3IyfXV4Bm3LBZHCbGJBdjU",
  authDomain: "opp4you-app.firebaseapp.com",
  projectId: "opp4you-app",
  storageBucket: "opp4you-app.appspot.com",
  messagingSenderId: "534106685635",
  appId: "1:534106685635:web:c53218e19ab87e656c6276",
  measurementId: "G-97P9Y8QGTD"
};

// Global Firebase variables
const appId = typeof __app_id !== 'undefined' ? __app_id : 'opp4you-app';
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
let currentUser = null; // To store the current authenticated user

const BASE_URL = 'http://localhost:3003/api';

// --- Utility Functions ---

/**
 * Displays a message in the global message box.
 * @param {string} message - The message to display.
 * @param {'success'|'error'} type - The type of message (success or error).
 * @param {number} duration - Duration in milliseconds for the message to be visible.
 */
function showMessage(message, type, duration = 5000) {
    const messageBox = document.getElementById('global-message-box');
    if (messageBox) { // Ensure messageBox exists before trying to use it
        messageBox.textContent = message;
        messageBox.classList.remove('hidden', 'bg-green-500', 'bg-red-500'); // Clean previous styles
        messageBox.classList.add(type === 'success' ? 'bg-green-500' : 'bg-red-500');
        setTimeout(() => {
            messageBox.classList.add('hidden');
        }, duration); // Hide after specified duration
    } else {
        console.warn("Global message box element not found.");
    }
}

/**
 * Opens a modal.
 * @param {HTMLElement} modalElement - The modal element to open.
 */
function openModal(modalElement) {
    modalElement.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent scrolling background
}

/**
 * Closes a modal.
 * @param {HTMLElement} modalElement - The modal element to close.
 */
function closeModal(modalElement) {
    modalElement.classList.add('hidden');
    document.body.style.overflow = ''; // Restore scrolling
}

/**
 * Updates the UI to reflect an authenticated user.
 * @param {string} uid - The user's UID.
 */
async function updateUIForAuthenticatedUser(uid) {
    const authButtons = document.getElementById('auth-buttons');
    const userInfo = document.getElementById('user-info');
    const welcomeMessage = document.getElementById('welcome-message');
    const adminLinkDesktop = document.getElementById('admin-link-desktop');
    const adminLinkMobile = document.getElementById('admin-link-mobile');

    if (authButtons) authButtons.classList.add('hidden');
    if (userInfo) userInfo.classList.remove('hidden');

    try {
        const userProfileRef = doc(db, 'artifacts', appId, 'users', uid, 'profile', 'public');
        const userProfileSnap = await getDoc(userProfileRef);

        if (userProfileSnap.exists()) {
            const profileData = userProfileSnap.data();
            if (welcomeMessage) welcomeMessage.textContent = `Welcome, ${profileData.username || 'User'}!`;
            if (profileData.role === 'admin') {
                if (adminLinkDesktop) adminLinkDesktop.classList.remove('hidden');
                if (adminLinkMobile) adminLinkMobile.classList.remove('hidden');
            } else {
                if (adminLinkDesktop) adminLinkDesktop.classList.add('hidden');
                if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
            }
        } else {
            if (welcomeMessage) welcomeMessage.textContent = `Welcome!`;
            if (adminLinkDesktop) adminLinkDesktop.classList.add('hidden');
            if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
        }
    } catch (error) {
        console.error("Error fetching user profile:", error);
        if (welcomeMessage) welcomeMessage.textContent = `Welcome!`;
        if (adminLinkDesktop) adminLinkDesktop.classList.add('hidden');
        if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
    }
}

/**
 * Updates the UI to reflect a signed-out user.
 */
function updateUIForSignedOutUser() {
    const authButtons = document.getElementById('auth-buttons');
    const userInfo = document.getElementById('user-info');
    const adminLinkDesktop = document.getElementById('admin-link-desktop');
    const adminLinkMobile = document.getElementById('admin-link-mobile');

    if (authButtons) authButtons.classList.remove('hidden');
    if (userInfo) userInfo.classList.add('hidden');
    if (adminLinkDesktop) adminLinkDesktop.classList.add('hidden');
    if (adminLinkMobile) adminLinkMobile.classList.add('hidden');
}


// --- Firebase Authentication State Listener ---
onAuthStateChanged(auth, async (user) => {
    currentUser = user; // Update global currentUser variable
    if (user) {
        await updateUIForAuthenticatedUser(user.uid);
    } else {
        updateUIForSignedOutUser();
    }
});

// --- Fetch and Render Functions ---

/**
 * Renders a single job card HTML.
 * @param {object} job - The job data.
 * @returns {string} - The HTML string for the job card.
 */
function renderJobCard(job) {
    const defaultLogo = 'https://placehold.co/50x50/ffffff/6B4EEB?text=O4U'; // Placeholder if no logoUrl
    const logoSrc = job.logoUrl && job.logoUrl !== '' ? job.logoUrl : defaultLogo;
    const tagsHtml = job.tags ? job.tags.map(tag => `<span class="bg-light-purple text-white text-xs px-3 py-1 rounded-full">${tag}</span>`).join('') : '';

    return `
        <div class="glass-card p-6 rounded-xl text-left flex flex-col h-full">
            <div class="flex items-center mb-4">
                <img src="${logoSrc}" alt="${job.company} Logo" class="rounded-lg mr-4 w-12 h-12 object-contain">
                <div>
                    <h3 class="text-xl font-semibold">${job.title}</h3>
                    <p class="text-sm text-gray-300">${job.company}</p>
                </div>
                <span class="ml-auto text-sm text-gray-300">${job.timeAgo || 'N/A'}</span>
            </div>
            <ul class="text-gray-200 text-sm mb-4 space-y-1">
                <li><i class="fas fa-map-marker-alt mr-2"></i>${job.location}</li>
                <li><i class="fas fa-clock mr-2"></i>${job.type || 'N/A'}</li>
                <li><i class="fas fa-dollar-sign mr-2"></i>${job.salary || 'N/A'}</li>
            </ul>
            <div class="flex flex-wrap gap-2 mb-6">
                ${tagsHtml}
            </div>
            <a href="${job.link}" target="_blank" class="btn-gradient w-full py-2 rounded-full font-semibold mt-auto text-center block" data-link="${job.link}">Apply Now</a>
        </div>
    `;
}

/**
 * Fetches and renders jobs into a specified container.
 * @param {string} containerId - The ID of the HTML element to render jobs into.
 * @param {number|null} limitCount - The maximum number of jobs to fetch, or null for all.
 * @param {string} [keyword=''] - Optional keyword for filtering.
 * @param {string} [location=''] - Optional location for filtering.
 */
async function fetchAndRenderJobs(containerId, limitCount = null, keyword = '', location = '') {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<p class="text-center text-gray-400 col-span-full">Loading jobs...</p>';

    try {
        let url = `${BASE_URL}/jobs`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const jobs = await response.json();
        
        let filteredJobs = jobs;
        if (keyword || location) {
            filteredJobs = jobs.filter(job => {
                const titleMatch = job.title?.toLowerCase().includes(keyword.toLowerCase());
                const locationMatch = job.location?.toLowerCase().includes(location.toLowerCase());
                return titleMatch && locationMatch;
            });
        }

        if (filteredJobs.length === 0) {
            container.innerHTML = '<p class="text-center text-gray-400 col-span-full">No jobs found.</p>';
            return []; // Return empty array to indicate no jobs found
        }

        const sortedJobs = filteredJobs.sort((a, b) => {
            const dateA = a._id ? new Date(parseInt(a._id.toString().substring(0, 8), 16) * 1000) : new Date(0);
            const dateB = b._id ? new Date(parseInt(b._id.toString().substring(0, 8), 16) * 1000) : new Date(0);
            return dateB - dateA; // Sort descending (latest first)
        });

        const jobsToRender = limitCount !== null ? sortedJobs.slice(0, limitCount) : sortedJobs;

        container.innerHTML = jobsToRender.map(renderJobCard).join('');
        return jobsToRender; // Return the jobs that were rendered
    } catch (error) {
        console.error('Error fetching jobs:', error);
        container.innerHTML = `<p class="text-center text-red-400 col-span-full">Failed to load jobs: ${error.message}</p>`;
        return [];
    }
}

/**
 * Renders a single training card HTML.
 * @param {object} training - The training data.
 * @returns {string} - The HTML string for the training card.
 */
function renderTrainingCard(training) {
    const defaultImage = 'https://placehold.co/400x200/6B4EEB/ffffff?text=Training+Image'; // Placeholder if no image
    const imgSrc = training.image && training.image !== '' ? training.image : defaultImage;

    // Format start date
    const startDate = training.start ? new Date(training.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';

    return `
        <div class="glass-card p-6 rounded-xl text-left flex flex-col h-full">
            <img src="${imgSrc}" alt="Training Image" class="rounded-lg mb-4 w-full h-48 object-cover">
            <div class="flex justify-between items-center mb-2">
                <span class="bg-light-purple text-white text-xs px-3 py-1 rounded-full">${training.mode || 'N/A'}</span>
                <span class="text-sm text-gray-300">${training.level || 'N/A'}</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">${training.title}</h3>
            <p class="text-gray-300 text-sm mb-4">${training.provider}</p>
            <ul class="text-gray-200 text-sm mb-4 space-y-1">
                <li><i class="far fa-calendar-alt mr-2"></i>Starts: ${startDate}</li>
                <li><i class="far fa-clock mr-2"></i>Duration: ${training.duration || 'N/A'}</li>
            </ul>
            <p class="text-gray-300 text-sm mb-4">${training.enrolled || '0'}+ enrolled</p>
            <a href="${training.link}" target="_blank" class="btn-gradient w-full py-2 rounded-full font-semibold mt-auto text-center block" data-link="${training.link}">Register Now</a>
        </div>
    `;
}

/**
 * Fetches and renders trainings into a specified container.
 * @param {string} containerId - The ID of the HTML element to render trainings into.
 * @param {number|null} limitCount - The maximum number of trainings to fetch, or null for all.
 * @param {string} [keyword=''] - Optional keyword for filtering.
 * @param {string} [location=''] - Optional location for filtering.
 */
async function fetchAndRenderTrainings(containerId, limitCount = null, keyword = '', location = '') {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<p class="text-center text-gray-400 col-span-full">Loading trainings...</p>';

    try {
        let url = `${BASE_URL}/trainings`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const trainings = await response.json();

        let filteredTrainings = trainings;
        if (keyword || location) {
            filteredTrainings = trainings.filter(training => {
                const titleMatch = training.title?.toLowerCase().includes(keyword.toLowerCase());
                const providerMatch = training.provider?.toLowerCase().includes(location.toLowerCase()); // Assuming location can apply to provider
                return titleMatch || providerMatch; // Changed to OR for broader training search
            });
        }

        if (filteredTrainings.length === 0) {
            container.innerHTML = '<p class="text-center text-gray-400 col-span-full">No trainings found.</p>';
            return []; // Return empty array to indicate no trainings found
        }

        const sortedTrainings = filteredTrainings.sort((a, b) => {
            const dateA = a._id ? new Date(parseInt(a._id.toString().substring(0, 8), 16) * 1000) : new Date(0);
            const dateB = b._id ? new Date(parseInt(b._id.toString().substring(0, 8), 16) * 1000) : new Date(0);
            return dateB - dateA; // Sort descending (latest first)
        });

        const trainingsToRender = limitCount !== null ? sortedTrainings.slice(0, limitCount) : sortedTrainings;

        container.innerHTML = trainingsToRender.map(renderTrainingCard).join('');
        return trainingsToRender; // Return the trainings that were rendered
    } catch (error) {
        console.error('Error fetching trainings:', error);
        container.innerHTML = `<p class="text-center text-red-400 col-span-full">Failed to load trainings: ${error.message}</p>`;
        return [];
    }
}


// --- Event Listeners and Initial Load ---
document.addEventListener('DOMContentLoaded', async () => {
    // Initial fetch for featured jobs and trainings on index.html
    const path = window.location.pathname;
    const featuredSection = document.getElementById('featured-opportunities-section');
    const searchResultsSection = document.getElementById('search-results-section');

    if (path.includes('index.html') || path === '/') {
        fetchAndRenderJobs('featured-job-cards-container', 6);
        fetchAndRenderTrainings('training-cards-container', 6);
        // Ensure search results section is hidden on initial load of index.html
        if (searchResultsSection) searchResultsSection.classList.add('hidden');
        if (featuredSection) featuredSection.classList.remove('hidden');
    } else if (path.includes('jobs.html')) {
        fetchAndRenderJobs('all-job-cards-container', null); // Fetch all for jobs page
    } else if (path.includes('trainings.html')) {
        fetchAndRenderTrainings('all-training-cards-container', null); // Fetch all for trainings page
    }

    // Modals and Auth
    const signinModal = document.getElementById('signin-modal');
    const signupModal = document.getElementById('signup-modal');
    const newsletterModal = document.getElementById('newsletter-modal');

    // Close Modals
    document.querySelectorAll('.close-button').forEach(button => {
        button.addEventListener('click', (e) => {
            closeModal(e.target.closest('.modal'));
        });
    });

    // Open Modals
    document.getElementById('signin-button')?.addEventListener('click', () => openModal(signinModal));
    document.getElementById('signup-button')?.addEventListener('click', () => openModal(signupModal));
    document.getElementById('newsletter-button')?.addEventListener('click', () => openModal(newsletterModal));

    // Mobile menu auth buttons (if they exist)
    document.getElementById('mobile-signin-button')?.addEventListener('click', () => openModal(signinModal));
    document.getElementById('mobile-signup-button')?.addEventListener('click', () => openModal(signupModal));

    // Sign Out button
    document.getElementById('signout-button')?.addEventListener('click', async () => {
        try {
            await signOut(auth);
            showMessage("Signed out successfully!", "success");
        } catch (error) {
            console.error("Sign out error:", error);
            showMessage(`Error signing out: ${error.message}`, "error");
        }
    });

    // Sign In Form Submission
    document.getElementById('signin-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signin-email').value;
        const password = document.getElementById('signin-password').value;
        const errorMessageDiv = document.getElementById('signin-error-message');
        if (errorMessageDiv) errorMessageDiv.classList.add('hidden');

        try {
            await signInWithEmailAndPassword(auth, email, password);
            showMessage("Signed in successfully!", "success");
            closeModal(signinModal);
        } catch (error) {
            console.error("Sign in error:", error);
            if (errorMessageDiv) {
                errorMessageDiv.textContent = error.message;
                errorMessageDiv.classList.remove('hidden');
            }
        }
    });

    // Sign Up Form Submission
    document.getElementById('signup-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signup-username').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const errorMessageDiv = document.getElementById('signup-error-message');
        if (errorMessageDiv) errorMessageDiv.classList.add('hidden');

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Store user profile in Firestore
            await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'public'), {
                username: username,
                email: email,
                role: 'user', // Default role for new sign-ups
                createdAt: new Date().toISOString()
            });

            showMessage("Account created and signed in successfully!", "success");
            closeModal(signupModal);
        } catch (error) {
            console.error("Sign up error:", error);
            if (errorMessageDiv) {
                errorMessageDiv.textContent = error.message;
                errorMessageDiv.classList.remove('hidden');
            }
        }
    });

    // Newsletter Form Submission
    document.getElementById('newsletter-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletter-email').value;
        const errorMessageDiv = document.getElementById('newsletter-error-message');
        const successMessageDiv = document.getElementById('newsletter-success-message');
        if (errorMessageDiv) errorMessageDiv.classList.add('hidden');
        if (successMessageDiv) successMessageDiv.classList.add('hidden');

        try {
            const response = await fetch(`${BASE_URL}/newsletter`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to subscribe.');
            }
            if (successMessageDiv) {
                successMessageDiv.textContent = data.message;
                successMessageDiv.classList.remove('hidden');
            }
            e.target.reset(); // Clear form
        } catch (error) {
            console.error("Newsletter subscription error:", error);
            if (errorMessageDiv) {
                errorMessageDiv.textContent = error.message;
                errorMessageDiv.classList.remove('hidden');
            }
        }
    });

    // Contact Form Submission
    document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value;
        const email = document.getElementById('contact-email').value;
        const message = document.getElementById('contact-message').value;
        const errorMessageDiv = document.getElementById('contact-error-message');
        const successMessageDiv = document.getElementById('contact-success-message');
        if (errorMessageDiv) errorMessageDiv.classList.add('hidden');
        if (successMessageDiv) successMessageDiv.classList.add('hidden');

        try {
            const response = await fetch(`${BASE_URL}/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, message })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to send message.');
            }
            if (successMessageDiv) {
                successMessageDiv.textContent = data.message;
                successMessageDiv.classList.remove('hidden');
            }
            e.target.reset(); // Clear form
        } catch (error) {
            console.error("Contact form submission error:", error);
            if (errorMessageDiv) {
                errorMessageDiv.textContent = error.message;
                errorMessageDiv.classList.remove('hidden');
            }
        }
    });

    // Search functionality for hero section
    document.getElementById('search-jobs-button')?.addEventListener('click', async () => {
        const jobTitleKeyword = document.getElementById('job-title-keyword').value.toLowerCase();
        const jobLocation = document.getElementById('job-location').value.toLowerCase();
        const featuredSection = document.getElementById('featured-opportunities-section');
        const searchResultsSection = document.getElementById('search-results-section');
        const searchJobCardsContainer = document.getElementById('search-job-cards-container');
        // Removed searchResultsMessage as it's now handled by showMessage
        
        if (!searchJobCardsContainer || !searchResultsSection || !featuredSection) return;

        searchJobCardsContainer.innerHTML = '<p class="text-center text-gray-400 col-span-full">Searching jobs...</p>';
        searchResultsSection.classList.remove('hidden');
        featuredSection.classList.add('hidden');

        try {
            const jobsFound = await fetchAndRenderJobs(searchJobCardsContainer.id, null, jobTitleKeyword, jobLocation);

            if (jobsFound.length === 0) {
                showMessage('No jobs found matching your criteria.', 'error', 3000);
            } else {
                showMessage(`Found ${jobsFound.length} jobs.`, 'success', 3000);
            }
        } catch (error) {
            console.error('Error during job search:', error);
            showMessage(`Error during search: ${error.message}`, 'error', 5000);
        }
    });

    document.getElementById('back-to-featured-button')?.addEventListener('click', () => {
        document.getElementById('search-results-section').classList.add('hidden');
        document.getElementById('featured-opportunities-section').classList.remove('hidden');
        // Re-fetch featured jobs to ensure they are up-to-date
        fetchAndRenderJobs('featured-job-cards-container', 6);
    });


    // Global search input toggle and functionality in header
    const searchButton = document.getElementById('search-button');
    const globalSearchInput = document.getElementById('global-search-input');

    searchButton?.addEventListener('click', () => {
        globalSearchInput.classList.toggle('hidden');
        if (!globalSearchInput.classList.contains('hidden')) {
            globalSearchInput.focus();
        }
    });

    globalSearchInput?.addEventListener('keypress', async (event) => {
        if (event.key === 'Enter') {
            const searchTerm = globalSearchInput.value.toLowerCase();
            const featuredSection = document.getElementById('featured-opportunities-section');
            const searchResultsSection = document.getElementById('search-results-section');
            const searchJobCardsContainer = document.getElementById('search-job-cards-container');

            if (!searchJobCardsContainer || !searchResultsSection || !featuredSection) return;

            searchJobCardsContainer.innerHTML = '<p class="text-center text-gray-400 col-span-full">Searching jobs...';
            searchResultsSection.classList.remove('hidden');
            featuredSection.classList.add('hidden');
            globalSearchInput.classList.add('hidden'); // Hide search input after search

            try {
                // Assuming global search can search both title and location
                const jobsFound = await fetchAndRenderJobs(searchJobCardsContainer.id, null, searchTerm, searchTerm);

                if (jobsFound.length === 0) {
                    showMessage('No jobs found matching your criteria.', 'error', 3000);
                } else {
                    showMessage(`Found ${jobsFound.length} jobs.`, 'success', 3000);
                }
            } catch (error) {
                console.error('Error during global job search:', error);
                showMessage(`Error during search: ${error.message}`, 'error', 5000);
            }
        }
    });

    // Hide global search input when clicking outside
    document.addEventListener('click', (event) => {
        if (globalSearchInput && !globalSearchInput.contains(event.target) && !searchButton.contains(event.target)) {
            globalSearchInput.classList.add('hidden');
        }
    });

    // Handle clicks on job/training cards that require login
    document.body.addEventListener('click', (event) => {
        const target = event.target.closest('.btn-gradient'); // Check if the clicked element or its parent is a .btn-gradient
        if (target && target.dataset.link) { // Check if it's a button with a data-link attribute
            event.preventDefault(); // Prevent default link behavior

            // Check if currentUser is defined and has a UID (user is logged in)
            if (currentUser && currentUser.uid) { 
                // If user is logged in, navigate to the actual link
                const link = target.dataset.link;
                if (link) {
                    window.open(link, '_blank'); // Open in new tab
                } else {
                    console.warn('No data-link found for this button.');
                }
            } else {
                // If user is not logged in, open the sign-in modal
                const signinModal = document.getElementById('signin-modal');
                if (signinModal) {
                    openModal(signinModal);
                }
            }
        }
    });

    // Check localStorage for dataUpdated flag
    // This part is crucial for making sure data updates are reflected after redirects from admin panel
    if (localStorage.getItem('dataUpdated') === 'true') {
        if (path.includes('index.html') || path === '/') {
            fetchAndRenderJobs('featured-job-cards-container', 6);
            fetchAndRenderTrainings('training-cards-container', 6);
        } else if (path.includes('jobs.html')) {
            fetchAndRenderJobs('all-job-cards-container', null);
        } else if (path.includes('trainings.html')) {
            fetchAndRenderTrainings('all-training-cards-container', null);
        }
        localStorage.removeItem('dataUpdated'); // Clear the flag after processing
    }

    // Initialize the global message box element when the DOM is ready
    // This is already done at the top of the script, but ensuring it's here for context
    // const messageBox = document.createElement('div');
    // messageBox.id = 'global-message-box';
    // messageBox.className = 'message-box hidden fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-white z-[1000]';
    // document.body.prepend(messageBox);
});

// Export functions for other pages to use (e.g., companies.html, trainings.html)
export { initializeApp, getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, db, appId, updateUIForAuthenticatedUser, updateUIForSignedOutUser, openModal, closeModal, showMessage, fetchAndRenderJobs, fetchAndRenderTrainings };

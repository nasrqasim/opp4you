 // Import Firebase SDKs from CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithCustomToken, signOut, signInWithEmailAndPassword, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, addDoc, query, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Global message box element - created immediately to ensure it's available
const messageBox = document.createElement('div');
messageBox.id = 'global-message-box';
messageBox.className = 'message-box hidden fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-white z-[1000]'; // Added Tailwind for styling
document.body.prepend(messageBox); // Add to the top of the body as early as possible

document.addEventListener('DOMContentLoaded', async () => {
    const BASE_URL = 'http://localhost:3003/api'; // Matches server.js port

    // Firebase configuration and initialization
    const firebaseConfig = {
        apiKey: "AIzaSyDGpwl1i_3pY3IyfXV4Bm3LBZHCbGJBdjU",
        authDomain: "opp4you-app.firebaseapp.com",
        projectId: "opp4you-app",
        storageBucket: "opp4you-app.appspot.com",
        messagingSenderId: "534106685635",
        appId: "1:534106685635:web:c53218e19ab87e656c6276",
        measurementId: "G-97P9Y8QGTD"
    };

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app); // Initialize Firestore

    // Global Firebase variables for Canvas environment (initialAuthToken might still be provided by Canvas)
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'opp4you-app';
    const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

    // Elements
    const adminPanelContent = document.getElementById('admin-panel-content'); // Admin content wrapper
    const notAuthorizedMessage = document.getElementById('not-authorized-message'); // Access denied message
    const goToSigninButton = document.getElementById('go-to-signin-button');
    const signinModal = document.getElementById('signin-modal');
    const signinForm = document.getElementById('signin-form');
    const signinEmailInput = document.getElementById('signin-email');
    const signinPasswordInput = document.getElementById('signin-password');
    const modalMessageBox = document.getElementById('modal-message-box'); // Message box for signin modal

    // Admin Action Modal Elements
    const adminActionModal = document.getElementById('action-modal');
    const adminModalTitle = document.getElementById('action-modal-title');
    const adminActionForm = document.getElementById('action-form');
    const actionModalMessageBox = document.getElementById('action-modal-message-box'); // Message box for action modal

    // Table bodies
    const jobsTableBody = document.getElementById('jobs-table-body');
    const trainingsTableBody = document.getElementById('trainings-table-body');
    const companiesTableBody = document.getElementById('companies-table-body');

    // Buttons for adding new items
    const addJobBtn = document.getElementById('add-job-button');
    const addTrainingBtn = document.getElementById('add-training-button');
    const addCompanyBtn = document.getElementById('add-company-button');

    // Tab buttons and sections
    const jobsTabButton = document.getElementById('jobs-tab-button');
    const trainingsTabButton = document.getElementById('trainings-tab-button');
    const companiesTabButton = document.getElementById('companies-tab-button');
    const jobsSection = document.getElementById('jobs-section');
    const trainingsSection = document.getElementById('trainings-section');
    const companiesSection = document.getElementById('companies-section');

    const signoutButton = document.getElementById('signout-button'); // Sign out button

    let currentUser = null; // To store the current authenticated user

    // --- Utility Functions ---

    /**
     * Displays a message in the global message box.
     * @param {string} message - The message to display.
     * @param {'success'|'error'} type - The type of message (success or error).
     */
    function showMessage(message, type) {
        if (messageBox) { // Ensure messageBox exists before trying to use it
            messageBox.textContent = message;
            messageBox.classList.remove('hidden', 'bg-green-500', 'bg-red-500'); // Clean previous styles
            messageBox.classList.add(type === 'success' ? 'bg-green-500' : 'bg-red-500');
            setTimeout(() => {
                messageBox.classList.add('hidden');
            }, 5000); // Hide after 5 seconds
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
        // Clear modal messages specific to action/signin modals
        if (actionModalMessageBox) {
            actionModalMessageBox.classList.add('hidden');
            actionModalMessageBox.textContent = '';
        }
        if (modalMessageBox) {
            modalMessageBox.classList.add('hidden');
            modalMessageBox.textContent = '';
        }
    }

    /**
     * Displays a confirmation modal and returns a Promise that resolves with true/false.
     * @param {string} title - The title for the confirmation.
     * @param {string} message - The message for the confirmation.
     * @returns {Promise<boolean>} - True if confirmed, false otherwise.
     */
    function showConfirmation(title, message) {
        return new Promise((resolve) => {
            const confirmationModal = document.getElementById('confirmation-modal');
            document.getElementById('confirmation-title').textContent = title;
            document.getElementById('confirmation-message').textContent = message;
            openModal(confirmationModal);

            const confirmYes = document.getElementById('confirm-yes');
            const confirmNo = document.getElementById('confirm-no');

            const handleConfirm = (result) => {
                confirmYes.removeEventListener('click', yesListener);
                confirmNo.removeEventListener('click', noListener);
                closeModal(confirmationModal);
                resolve(result);
            };

            const yesListener = () => handleConfirm(true);
            const noListener = () => handleConfirm(false);

            confirmYes.addEventListener('click', yesListener);
            confirmNo.addEventListener('click', noListener);
        });
    }

    /**
     * Sets a flag in localStorage to indicate data has been updated.
     * This is used by other pages (jobs.html, trainings.html, companies.html) to refresh their data.
     */
    function setDataUpdatedFlag() {
        localStorage.setItem('dataUpdated', 'true');
    }

    // --- Authentication and Authorization ---

    /**
     * Checks if the current user has the 'admin' custom claim.
     * Forces a token refresh to ensure latest claims are available.
     * @param {firebase.User} user - The authenticated Firebase user object.
     * @returns {Promise<boolean>} - True if the user is an admin, false otherwise.
     */
    async function isAdmin(user) {
        if (!user) {
            console.warn("isAdmin called with null user.");
            return false;
        }
        try {
            // Force refresh the ID token to get the latest custom claims
            const idTokenResult = await user.getIdTokenResult(true); // 'true' forces a refresh
            console.log("User claims:", idTokenResult.claims); // Log claims for debugging
            return idTokenResult.claims.admin === true;
        } catch (error) {
            console.error("Error checking admin status from claims:", error);
            return false;
        }
    }

    /**
     * Handles tab switching in the admin panel.
     * @param {string} tabName - The name of the tab to activate ('jobs', 'trainings', 'companies').
     */
    function switchTab(tabName) {
        // Deactivate all tab buttons and hide all sections
        jobsTabButton.classList.remove('active');
        trainingsTabButton.classList.remove('active');
        companiesTabButton.classList.remove('active');

        jobsSection.classList.add('hidden');
        trainingsSection.classList.add('hidden');
        companiesSection.classList.add('hidden');

        // Activate the selected tab and show its section
        if (tabName === 'jobs') {
            jobsTabButton.classList.add('active');
            jobsSection.classList.remove('hidden');
            fetchAndRenderJobs(); // Re-fetch data when tab is switched
        } else if (tabName === 'trainings') {
            trainingsTabButton.classList.add('active');
            trainingsSection.classList.remove('hidden');
            fetchAndRenderTrainings(); // Re-fetch data when tab is switched
        } else if (tabName === 'companies') {
            companiesTabButton.classList.add('active');
            companiesSection.classList.remove('hidden');
            fetchAndRenderCompanies(); // Re-fetch data when tab is switched
        }
    }

    // Initial authentication check and UI update
    onAuthStateChanged(auth, async (user) => {
        currentUser = user; // Set global currentUser
        if (user) {
            console.log("User logged in:", user.uid);
            // If user is logged in, check admin status immediately
            if (await isAdmin(user)) {
                adminPanelContent.classList.remove('hidden'); // Show admin content
                notAuthorizedMessage.classList.add('hidden'); // Hide access denied message
                closeModal(signinModal); // Ensure sign-in modal is closed if admin logs in
                
                // Show welcome message and sign out button
                const welcomeMessageElement = document.getElementById('welcome-message');
                const userInfoElement = document.getElementById('user-info');
                if (welcomeMessageElement) welcomeMessageElement.textContent = `Welcome, Admin!`;
                if (userInfoElement) userInfoElement.classList.remove('hidden');

                // Activate default tab (Jobs)
                switchTab('jobs');

            } else {
                // User is logged in but not an admin
                adminPanelContent.classList.add('hidden'); // Hide admin content
                notAuthorizedMessage.classList.remove('hidden'); // Show access denied message
                const userInfoElement = document.getElementById('user-info');
                if (userInfoElement) userInfoElement.classList.add('hidden'); // Hide sign out button
                // Only show sign-in modal if on the admin page
                if (window.location.pathname.includes('admin.html')) {
                    openModal(signinModal);
                } else {
                    closeModal(signinModal);
                }
            }
        } else {
            console.log("No user logged in.");
            // No user logged in, show not authorized and open sign-in modal
            adminPanelContent.classList.add('hidden'); // Hide admin content
            notAuthorizedMessage.classList.remove('hidden'); // Show access denied message
            const userInfoElement = document.getElementById('user-info');
            if (userInfoElement) userInfoElement.classList.add('hidden'); // Hide sign out button
            openModal(signinModal); // Always open sign-in if no user on admin page
        }
        // After auth state is fully determined and UI is updated, make the main content wrapper visible
        const mainContentWrapper = document.getElementById('main-content-wrapper');
        if (mainContentWrapper) mainContentWrapper.classList.add('visible');
    });

    // Handle initial custom token sign-in (for Canvas environment)
    if (initialAuthToken) {
        try {
            await signInWithCustomToken(auth, initialAuthToken);
            console.log("Signed in with custom token.");
        } catch (error) {
            console.error("Error signing in with custom token:", error);
            // Fallback to anonymous or prompt sign-in if custom token fails
            await signInAnonymously(auth);
            console.log("Signed in anonymously as fallback.");
        }
    } else {
        // If no custom token, sign in anonymously or prompt for credentials
        await signInAnonymously(auth);
        console.log("Signed in anonymously.");
    }

    // Sign In form submission for admin access
    signinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = signinEmailInput.value;
        const password = signinPasswordInput.value;
        if (modalMessageBox) modalMessageBox.classList.add('hidden'); // Hide previous messages

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            console.log("Admin signed in:", userCredential.user.uid);
            // After successful sign-in, force a token refresh to get updated claims
            await userCredential.user.getIdToken(true); 
            // The onAuthStateChanged listener will now handle closing the modal and updating the UI
        } catch (error) {
            console.error("Sign in error:", error);
            if (modalMessageBox) {
                modalMessageBox.textContent = error.message;
                modalMessageBox.classList.remove('hidden');
            }
        }
    });

    // Go to Sign In button on "Not Authorized" message
    goToSigninButton.addEventListener('click', () => {
        openModal(signinModal);
    });

    // Sign Out button event listener
    if (signoutButton) {
        signoutButton.addEventListener('click', async () => {
            try {
                await signOut(auth);
                showMessage("Signed out successfully!", "success");
                // UI will be updated by onAuthStateChanged listener
            } catch (error) {
                console.error("Error signing out:", error);
                showMessage(`Error signing out: ${error.message}`, "error");
            }
        });
    }


    // --- Tab Navigation Event Listeners ---
    if (jobsTabButton) jobsTabButton.addEventListener('click', () => switchTab('jobs'));
    if (trainingsTabButton) trainingsTabButton.addEventListener('click', () => switchTab('trainings'));
    if (companiesTabButton) companiesTabButton.addEventListener('click', () => switchTab('companies'));


    // --- Job Management Functions ---

    /**
     * Fetches jobs from the backend and renders them into the table.
     */
    async function fetchAndRenderJobs() {
        if (!jobsTableBody) return; // Ensure element exists
        jobsTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-gray-400">Loading jobs...</td></tr>';
        try {
            const response = await fetch(`${BASE_URL}/jobs`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const jobs = await response.json();
            jobsTableBody.innerHTML = '';

            if (jobs.length === 0) {
                jobsTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-gray-400">No jobs found.</td></tr>';
                return;
            }

            jobs.forEach(job => {
                const row = jobsTableBody.insertRow();
                row.dataset.id = job._id; 
                row.innerHTML = `
                    <td>${job.title}</td>
                    <td>${job.company}</td>
                    <td>${job.location}</td>
                    <td>${job.type || 'N/A'}</td>
                    <td>${job.salary || 'N/A'}</td>
                    <td class="action-buttons">
                        <button class="btn-edit" data-action="edit-job">Edit</button>
                        <button class="btn-delete" data-action="delete-job">Delete</button>
                    </td>
                `;
            });
        } catch (error) {
            console.error('Error fetching jobs:', error);
            showMessage(`Failed to load jobs: ${error.message}`, 'error');
            jobsTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-red-400">Error loading jobs.</td></tr>';
        }
    }

    /**
     * Renders the job form in the admin action modal.
     * @param {object} jobData - Existing job data for editing, or empty object for adding.
     * @param {string} type - 'add' or 'edit'.
     */
    function renderJobForm(jobData = {}, type) {
        if (!adminModalTitle || !adminActionForm || !adminActionModal) return; // Ensure elements exist
        adminModalTitle.textContent = type === 'add' ? 'Add New Job' : 'Edit Job';
        
        let selectedLogoBase64 = jobData.logoUrl || ''; 

        adminActionForm.innerHTML = `
            <div>
                <label for="job-title" class="block text-lg font-medium mb-2">Job Title</label>
                <input type="text" id="job-title" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.title || ''}" required>
            </div>
            <div>
                <label for="job-company" class="block text-lg font-medium mb-2">Company</label>
                <input type="text" id="job-company" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.company || ''}" required>
            </div>
            <div>
                <label for="job-location" class="block text-lg font-medium mb-2">Location</label>
                <input type="text" id="job-location" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.location || ''}" required>
            </div>
            <div>
                <label for="job-category" class="block text-lg font-medium mb-2">Category</label>
                <input type="text" id="job-category" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.category || ''}" required>
            </div>
            <div>
                <label for="job-type" class="block text-lg font-medium mb-2">Type</label>
                <input type="text" id="job-type" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.type || ''}" required>
            </div>
            <div>
                <label for="job-salary" class="block text-lg font-medium mb-2">Salary</label>
                <input type="text" id="job-salary" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.salary || ''}" required>
            </div>
            <div>
                <label for="job-description" class="block text-lg font-medium mb-2">Description</label>
                <textarea id="job-description" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" rows="5" required>${jobData.description || ''}</textarea>
            </div>
            <div>
                <label for="job-requirements" class="block text-lg font-medium mb-2">Requirements (comma-separated)</label>
                <input type="text" id="job-requirements" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.tags ? jobData.tags.join(', ') : ''}">
            </div>
            <div>
                <label for="job-apply-link" class="block text-lg font-medium mb-2">Apply Link</label>
                <input type="url" id="job-apply-link" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${jobData.link || ''}" required>
            </div>
            <div>
                <label for="job-logo-file" class="block text-lg font-medium mb-2">Company Logo (Choose File)</label>
                <input type="file" id="job-logo-file" accept="image/*" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple">
                ${selectedLogoBase64 ? `<img id="job-logo-preview" src="${selectedLogoBase64}" class="mt-2 w-24 h-24 object-contain rounded-md border border-gray-600" alt="Logo Preview">` : '<img id="job-logo-preview" src="https://placehold.co/60x60/ffffff/6B4EEB?text=O4U" class="mt-2 w-24 h-24 object-contain rounded-md border border-gray-600" alt="Logo Preview">'}
            </div>
            <button type="submit" class="btn-gradient w-full py-3 rounded-full text-lg font-semibold">${type === 'add' ? 'Add Job' : 'Save Changes'}</button>
        `;
        openModal(adminActionModal);

        const jobLogoFileInput = document.getElementById('job-logo-file');
        const jobLogoPreview = document.getElementById('job-logo-preview');

        if (jobLogoFileInput && jobLogoPreview) { // Defensive check
            jobLogoFileInput.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        selectedLogoBase64 = e.target.result;
                        jobLogoPreview.src = selectedLogoBase64;
                    };
                    reader.readAsDataURL(file);
                } else {
                    selectedLogoBase64 = ''; // Clear if no file selected
                    jobLogoPreview.src = 'https://placehold.co/60x60/ffffff/6B4EEB?text=O4U'; // Default placeholder
                }
            });
        }

        adminActionForm.onsubmit = async (e) => {
            e.preventDefault();
            if (!currentUser || !await isAdmin(currentUser)) {
                if (actionModalMessageBox) {
                    actionModalMessageBox.textContent = "You do not have permission to perform this action.";
                    actionModalMessageBox.classList.remove('hidden');
                } else {
                    showMessage("You do not have permission to perform this action.", "error");
                }
                return;
            }

            const idToken = await auth.currentUser.getIdToken();
            const job = {
                title: document.getElementById('job-title').value,
                company: document.getElementById('job-company').value,
                location: document.getElementById('job-location').value,
                category: document.getElementById('job-category').value,
                type: document.getElementById('job-type').value,
                salary: document.getElementById('job-salary').value,
                description: document.getElementById('job-description').value,
                tags: document.getElementById('job-requirements').value.split(',').map(item => item.trim()).filter(item => item),
                link: document.getElementById('job-apply-link').value,
                logoUrl: selectedLogoBase64, 
                timeAgo: "just now" // Automatically set for new jobs
            };

            try {
                let response;
                if (type === 'add') {
                    response = await fetch(`${BASE_URL}/jobs`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${idToken}`
                        },
                        body: JSON.stringify(job)
                    });
                } else { // edit
                    response = await fetch(`${BASE_URL}/jobs/${jobData._id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${idToken}`
                        },
                        body: JSON.stringify(job)
                    });
                }

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                }

                showMessage(`Job ${type === 'add' ? 'added' : 'updated'} successfully!`, 'success');
                closeModal(adminActionModal);
                fetchAndRenderJobs();
                setDataUpdatedFlag();
            }
            catch (error) {
                console.error(`Error ${type === 'add' ? 'adding' : 'updating'} job:`, error);
                if (actionModalMessageBox) {
                    actionModalMessageBox.textContent = `Failed to ${type === 'add' ? 'add' : 'update'} job: ${error.message}`;
                    actionModalMessageBox.classList.remove('hidden');
                } else {
                    showMessage(`Failed to ${type === 'add' ? 'add' : 'update'} job: ${error.message}`, 'error');
                }
            }
        };
    }

    // Event listener for Add New Job button
    if (addJobBtn) addJobBtn.addEventListener('click', () => renderJobForm({}, 'add'));

    // Event listener for Job table actions (Edit/Delete)
    if (jobsTableBody) {
        jobsTableBody.addEventListener('click', async (e) => {
            const target = e.target;
            const row = target.closest('tr');
            if (!row) return;

            const jobId = row.dataset.id;

            if (target.dataset.action === 'edit-job') {
                if (!currentUser || !await isAdmin(currentUser)) {
                    showMessage("You do not have permission to perform this action.", "error");
                    return;
                }
                try {
                    const response = await fetch(`${BASE_URL}/jobs/${jobId}`);
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                    }
                    const jobData = await response.json();
                    renderJobForm(jobData, 'edit');
                } catch (error) {
                    console.error('Error fetching job for edit:', error);
                    showMessage(`Failed to load job for editing: ${error.message}`, 'error');
                }
            } else if (target.dataset.action === 'delete-job') {
                if (!currentUser || !await isAdmin(currentUser)) {
                    showMessage("You do not have permission to perform this action.", "error");
                    return;
                }
                const confirmed = await showConfirmation('Confirm Deletion', 'Are you sure you want to delete this job? This action cannot be undone.');
                if (confirmed) {
                    try {
                        const idToken = await auth.currentUser.getIdToken();
                        const response = await fetch(`${BASE_URL}/jobs/${jobId}`, {
                            method: 'DELETE',
                            headers: {
                                'Authorization': `Bearer ${idToken}`
                            }
                        });

                        if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                        }

                        showMessage('Job deleted successfully!', 'success');
                        fetchAndRenderJobs();
                        setDataUpdatedFlag();
                    } catch (error) {
                        console.error('Error deleting job:', error);
                        showMessage(`Failed to delete job: ${error.message}`, 'error');
                    }
                }
            }
        });
    }

    // --- Training Management Functions ---

    /**
     * Fetches trainings from the backend and renders them into the table.
     */
    async function fetchAndRenderTrainings() {
        if (!trainingsTableBody) return; // Ensure element exists
        trainingsTableBody.innerHTML = '<tr><td colspan="5" class="text-center text-gray-400">Loading trainings...</td></tr>';
        try {
            const response = await fetch(`${BASE_URL}/trainings`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const trainings = await response.json();
            trainingsTableBody.innerHTML = '';

            if (trainings.length === 0) {
                trainingsTableBody.innerHTML = '<tr><td colspan="5" class="text-center text-gray-400">No trainings found.</td></tr>';
                return;
            }

            trainings.forEach(training => {
                const row = trainingsTableBody.insertRow();
                row.dataset.id = training._id;
                row.innerHTML = `
                    <td>${training.title}</td>
                    <td>${training.provider}</td>
                    <td>${training.category || 'N/A'}</td>
                    <td>${training.level || 'N/A'}</td>
                    <td class="action-buttons">
                        <button class="btn-edit" data-action="edit-training">Edit</button>
                        <button class="btn-delete" data-action="delete-training">Delete</button>
                    </td>
                `;
            });
        } catch (error) {
            console.error('Error fetching trainings:', error);
            showMessage(`Failed to load trainings: ${error.message}`, 'error');
            trainingsTableBody.innerHTML = '<tr><td colspan="5" class="text-center text-red-400">Error loading trainings.</td></tr>';
        }
    }

    /**
     * Renders the training form in the admin action modal.
     * @param {object} trainingData - Existing training data for editing, or empty object for adding.
     * @param {string} type - 'add' or 'edit'.
     */
    function renderTrainingForm(trainingData = {}, type) {
        if (!adminModalTitle || !adminActionForm || !adminActionModal) return; // Ensure elements exist
        adminModalTitle.textContent = type === 'add' ? 'Add New Training' : 'Edit Training';
        
        let selectedImageBase64 = trainingData.image || ''; 

        // Convert stored date string to YYYY-MM-DD format for date input
        const startDateValue = trainingData.start ? new Date(trainingData.start).toISOString().split('T')[0] : '';

        adminActionForm.innerHTML = `
            <div>
                <label for="training-title" class="block text-lg font-medium mb-2">Training Title</label>
                <input type="text" id="training-title" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.title || ''}" required>
            </div>
            <div>
                <label for="training-provider" class="block text-lg font-medium mb-2">Provider</label>
                <input type="text" id="training-provider" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.provider || ''}" required>
            </div>
            <div>
                <label for="training-category" class="block text-lg font-medium mb-2">Category</label>
                <input type="text" id="training-category" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.category || ''}" required>
            </div>
            <div>
                <label for="training-level" class="block text-lg font-medium mb-2">Level</label>
                <input type="text" id="training-level" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.level || ''}" required>
            </div>
            <div>
                <label for="training-mode" class="block text-lg font-medium mb-2">Mode (e.g., Online, Hybrid, Remote)</label>
                <input type="text" id="training-mode" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.mode || ''}">
            </div>
            <div>
                <label for="training-start-date" class="block text-lg font-medium mb-2">Start Date</label>
                <input type="date" id="training-start-date" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${startDateValue}">
            </div>
            <div>
                <label for="training-duration" class="block text-lg font-medium mb-2">Duration (e.g., '4 weeks', '2 months')</label>
                <input type="text" id="training-duration" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.duration || ''}">
            </div>
            <div>
                <label for="training-enrolled" class="block text-lg font-medium mb-2">Enrolled (Read-only)</label>
                <input type="text" id="training-enrolled" class="w-full p-3 rounded-md bg-gray-700 bg-opacity-10 border border-white border-opacity-20 focus:outline-none" value="${trainingData.enrolled !== undefined ? trainingData.enrolled : '50+'}" readonly>
            </div>
            <div>
                <label for="training-description" class="block text-lg font-medium mb-2">Description</label>
                <textarea id="training-description" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" rows="5" required>${trainingData.description || ''}</textarea>
            </div>
            <div>
                <label for="training-link" class="block text-lg font-medium mb-2">Training Link</label>
                <input type="url" id="training-link" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${trainingData.link || ''}" required>
            </div>
            <div>
                <label for="training-image-file" class="block text-lg font-medium mb-2">Training Image (Choose File)</label>
                <input type="file" id="training-image-file" accept="image/*" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple">
                ${selectedImageBase64 ? `<img id="training-image-preview" src="${selectedImageBase64}" class="mt-2 w-48 h-24 object-cover rounded-md border border-gray-600" alt="Training Image Preview">` : '<img id="training-image-preview" src="https://placehold.co/400x200/6B4EEB/ffffff?text=Training+Image" class="mt-2 w-48 h-24 object-cover rounded-md border border-gray-600" alt="Training Image Preview">'}
            </div>
            <button type="submit" class="btn-gradient w-full py-3 rounded-full text-lg font-semibold">${type === 'add' ? 'Add Training' : 'Save Changes'}</button>
        `;
        openModal(adminActionModal);

        const trainingImageFileInput = document.getElementById('training-image-file');
        const trainingImagePreview = document.getElementById('training-image-preview');

        if (trainingImageFileInput && trainingImagePreview) { // Defensive check
            trainingImageFileInput.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        selectedImageBase64 = e.target.result;
                        trainingImagePreview.src = selectedImageBase64;
                    };
                    reader.readAsDataURL(file);
                } else {
                    selectedImageBase64 = ''; // Clear if no file selected
                    trainingImagePreview.src = 'https://placehold.co/400x200/6B4EEB/ffffff?text=Training+Image'; // Default placeholder
                }
            });
        }

        adminActionForm.onsubmit = async (e) => {
            e.preventDefault();
            if (!currentUser || !await isAdmin(currentUser)) {
                if (actionModalMessageBox) {
                    actionModalMessageBox.textContent = "You do not have permission to perform this action.";
                    actionModalMessageBox.classList.remove('hidden');
                } else {
                    showMessage("You do not have permission to perform this action.", "error");
                }
                return;
            }

            const idToken = await auth.currentUser.getIdToken();
            const training = {
                title: document.getElementById('training-title').value,
                provider: document.getElementById('training-provider').value,
                category: document.getElementById('training-category').value,
                level: document.getElementById('training-level').value,
                mode: document.getElementById('training-mode').value, // Get mode
                start: document.getElementById('training-start-date').value, // Get start date
                duration: document.getElementById('training-duration').value, // Get duration
                description: document.getElementById('training-description').value,
                link: document.getElementById('training-link').value,
                image: selectedImageBase64,
            };

            try {
                let response;
                if (type === 'add') {
                    response = await fetch(`${BASE_URL}/trainings`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${idToken}`
                        },
                        body: JSON.stringify(training)
                    });
                } else { // edit
                    response = await fetch(`${BASE_URL}/trainings/${trainingData._id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${idToken}`
                        },
                        body: JSON.stringify(training)
                    });
                }

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                }

                showMessage(`Training ${type === 'add' ? 'added' : 'updated'} successfully!`, 'success');
                closeModal(adminActionModal);
                fetchAndRenderTrainings();
                setDataUpdatedFlag();
            } catch (error) {
                console.error(`Error ${type === 'add' ? 'adding' : 'updating'} training:`, error);
                if (actionModalMessageBox) {
                    actionModalMessageBox.textContent = `Failed to ${type === 'add' ? 'add' : 'update'} training: ${error.message}`;
                    actionModalMessageBox.classList.remove('hidden');
                } else {
                    showMessage(`Failed to ${type === 'add' ? 'add' : 'update'} training: ${error.message}`, 'error');
                }
            }
        };
    }

    // Event listener for Add New Training button
    if (addTrainingBtn) addTrainingBtn.addEventListener('click', () => renderTrainingForm({}, 'add'));

    // Event listener for Training table actions (Edit/Delete)
    if (trainingsTableBody) {
        trainingsTableBody.addEventListener('click', async (e) => {
            const target = e.target;
            const row = target.closest('tr');
            if (!row) return;

            const trainingId = row.dataset.id;

            if (target.dataset.action === 'edit-training') {
                if (!currentUser || !await isAdmin(currentUser)) {
                    showMessage("You do not have permission to perform this action.", "error");
                    return;
                }
                try {
                    const response = await fetch(`${BASE_URL}/trainings/${trainingId}`);
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                    }
                    const trainingData = await response.json();
                    renderTrainingForm(trainingData, 'edit');
                } catch (error) {
                    console.error('Error fetching training for edit:', error);
                    showMessage(`Failed to load training for editing: ${error.message}`, 'error');
                }
            } else if (target.dataset.action === 'delete-training') {
                if (!currentUser || !await isAdmin(currentUser)) {
                    showMessage("You do not have permission to perform this action.", "error");
                    return;
                }
                const confirmed = await showConfirmation('Confirm Deletion', 'Are you sure you want to delete this training? This action cannot be undone.');
                if (confirmed) {
                    try {
                        const idToken = await auth.currentUser.getIdToken();
                        const response = await fetch(`${BASE_URL}/trainings/${trainingId}`, {
                            method: 'DELETE',
                            headers: {
                                'Authorization': `Bearer ${idToken}`
                            }
                        });

                        if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                        }

                        showMessage('Training deleted successfully!', 'success');
                        fetchAndRenderTrainings();
                        setDataUpdatedFlag();
                    } catch (error) {
                        console.error('Error deleting training:', error);
                        showMessage(`Failed to delete training: ${error.message}`, 'error');
                    }
                }
            }
        });
    }

    // --- Company Management Functions ---

    /**
     * Fetches companies from the backend and renders them into the table.
     */
    async function fetchAndRenderCompanies() {
        if (!companiesTableBody) return; // Ensure element exists
        companiesTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-gray-400">Loading companies...</td></tr>';
        try {
            const response = await fetch(`${BASE_URL}/companies`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const companies = await response.json();
            companiesTableBody.innerHTML = '';

            if (companies.length === 0) {
                companiesTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-gray-400">No companies found.</td></tr>';
                return;
            }

            companies.forEach(company => {
                const row = companiesTableBody.insertRow();
                row.dataset.id = company._id;
                row.innerHTML = `
                    <td>${company.name}</td>
                    <td>${company.industry || 'N/A'}</td>
                    <td>${company.location || 'N/A'}</td>
                    <td class="action-buttons">
                        <button class="btn-edit" data-action="edit-company">Edit</button>
                        <button class="btn-delete" data-action="delete-company">Delete</button>
                    </td>
                `;
            });
        } catch (error) {
            console.error('Error fetching companies:', error);
            showMessage(`Failed to load companies: ${error.message}`, 'error');
            companiesTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-red-400">Error loading companies.</td></tr>';
        }
    }

    /**
     * Renders the company form in the admin action modal.
     * @param {object} companyData - Existing company data for editing, or empty object for adding.
     * @param {string} type - 'add' or 'edit'.
     */
    function renderCompanyForm(companyData = {}, type) {
        if (!adminModalTitle || !adminActionForm || !adminActionModal) return; // Ensure elements exist
        adminModalTitle.textContent = type === 'add' ? 'Add New Company' : 'Edit Company';
        
        let selectedLogoBase64 = companyData.logoUrl || ''; 

        adminActionForm.innerHTML = `
            <div>
                <label for="company-name" class="block text-lg font-medium mb-2">Company Name</label>
                <input type="text" id="company-name" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${companyData.name || ''}" required>
            </div>
            <div>
                <label for="company-industry" class="block text-lg font-medium mb-2">Industry</label>
                <input type="text" id="company-industry" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${companyData.industry || ''}">
            </div>
            <div>
                <label for="company-location" class="block text-lg font-medium mb-2">Location</label>
                <input type="text" id="company-location" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${companyData.location || ''}">
            </div>
            <div>
                <label for="company-description" class="block text-lg font-medium mb-2">Description</label>
                <textarea id="company-description" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" rows="5">${companyData.description || ''}</textarea>
            </div>
            <div>
                <label for="company-website" class="block text-lg font-medium mb-2">Website URL</label>
                <input type="url" id="company-website" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple" value="${companyData.website || ''}">
            </div>
            <div>
                <label for="company-logo-file" class="block text-lg font-medium mb-2">Company Logo (Choose File)</label>
                <input type="file" id="company-logo-file" accept="image/*" class="w-full p-3 rounded-md bg-white bg-opacity-10 border border-white border-opacity-20 focus:outline-none focus:ring-2 focus:ring-light-purple">
                ${selectedLogoBase64 ? `<img id="company-logo-preview" src="${selectedLogoBase64}" class="mt-2 w-24 h-24 object-contain rounded-md border border-gray-600" alt="Logo Preview">` : '<img id="company-logo-preview" src="https://placehold.co/60x60/ffffff/6B4EEB?text=O4U" class="mt-2 w-24 h-24 object-contain rounded-md border border-gray-600" alt="Logo Preview">'}
            </div>
            <button type="submit" class="btn-gradient w-full py-3 rounded-full text-lg font-semibold">${type === 'add' ? 'Add Company' : 'Save Changes'}</button>
        `;
        openModal(adminActionModal);

        const companyLogoFileInput = document.getElementById('company-logo-file');
        const companyLogoPreview = document.getElementById('company-logo-preview');

        if (companyLogoFileInput && companyLogoPreview) { // Defensive check
            companyLogoFileInput.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        selectedLogoBase64 = e.target.result;
                        companyLogoPreview.src = selectedLogoBase64;
                    };
                    reader.readAsDataURL(file);
                } else {
                    selectedLogoBase64 = ''; // Clear if no file selected
                    companyLogoPreview.src = 'https://placehold.co/60x60/ffffff/6B4EEB?text=O4U'; // Default placeholder
                }
            });
        }

        adminActionForm.onsubmit = async (e) => {
            e.preventDefault();
            if (!currentUser || !await isAdmin(currentUser)) {
                if (actionModalMessageBox) {
                    actionModalMessageBox.textContent = "You do not have permission to perform this action.";
                    actionModalMessageBox.classList.remove('hidden');
                } else {
                    showMessage("You do not have permission to perform this action.", "error");
                }
                return;
            }

            const idToken = await auth.currentUser.getIdToken();
            const company = {
                name: document.getElementById('company-name').value,
                industry: document.getElementById('company-industry').value,
                location: document.getElementById('company-location').value,
                description: document.getElementById('company-description').value,
                website: document.getElementById('company-website').value,
                logoUrl: selectedLogoBase64,
            };

            try {
                let response;
                if (type === 'add') {
                    response = await fetch(`${BASE_URL}/companies`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${idToken}`
                        },
                        body: JSON.stringify(company)
                    });
                } else { // edit
                    response = await fetch(`${BASE_URL}/companies/${companyData._id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${idToken}`
                        },
                        body: JSON.stringify(company)
                    });
                }

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                }

                showMessage(`Company ${type === 'add' ? 'added' : 'updated'} successfully!`, 'success');
                closeModal(adminActionModal);
                fetchAndRenderCompanies();
                setDataUpdatedFlag();
            } catch (error) {
                console.error(`Error ${type === 'add' ? 'add' : 'update'}ing company:`, error);
                if (actionModalMessageBox) {
                    actionModalMessageBox.textContent = `Failed to ${type === 'add' ? 'add' : 'update'} company: ${error.message}`;
                    actionModalMessageBox.classList.remove('hidden');
                } else {
                    showMessage(`Failed to ${type === 'add' ? 'add' : 'update'} company: ${error.message}`, 'error');
                }
            }
        };
    }

    // Event listener for Add New Company button
    if (addCompanyBtn) addCompanyBtn.addEventListener('click', () => renderCompanyForm({}, 'add'));

    // Event listener for Company table actions (Edit/Delete)
    if (companiesTableBody) {
        companiesTableBody.addEventListener('click', async (e) => {
            const target = e.target;
            const row = target.closest('tr');
            if (!row) return;

            const companyId = row.dataset.id;

            if (target.dataset.action === 'edit-company') {
                if (!currentUser || !await isAdmin(currentUser)) {
                    showMessage("You do not have permission to perform this action.", "error");
                    return;
                }
                try {
                    const response = await fetch(`${BASE_URL}/companies/${companyId}`);
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                    }
                    const companyData = await response.json();
                    renderCompanyForm(companyData, 'edit');
                } catch (error) {
                    console.error('Error fetching company for edit:', error);
                    showMessage(`Failed to load company for editing: ${error.message}`, 'error');
                }
            } else if (target.dataset.action === 'delete-company') {
                if (!currentUser || !await isAdmin(currentUser)) {
                    showMessage("You do not have permission to perform this action.", "error");
                    return;
                }
                const confirmed = await showConfirmation('Confirm Deletion', 'Are you sure you want to delete this company? This action cannot be undone.');
                if (confirmed) {
                    try {
                        const idToken = await auth.currentUser.getIdToken();
                        const response = await fetch(`${BASE_URL}/companies/${companyId}`, {
                            method: 'DELETE',
                            headers: {
                                'Authorization': `Bearer ${idToken}`
                            }
                        });

                        if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                        }

                        showMessage('Company deleted successfully!', 'success');
                        fetchAndRenderCompanies();
                        setDataUpdatedFlag();
                    } catch (error) {
                        console.error('Error deleting company:', error);
                        showMessage(`Failed to delete company: ${error.message}`, 'error');
                    }
                }
            }
        });
    }

    // Mobile menu toggle for admin.html
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenuButton = document.getElementById('close-menu-button');
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu-link');

    const openMobileMenu = () => { if (mobileMenu) mobileMenu.classList.remove('hidden'); document.body.style.overflow = 'hidden'; };
    const closeMobileMenu = () => { if (mobileMenu) mobileMenu.classList.add('hidden'); document.body.style.overflow = ''; };

    if (mobileMenuButton) mobileMenuButton.addEventListener('click', openMobileMenu);
    if (closeMenuButton) closeMenuButton.addEventListener('click', closeMobileMenu);
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Ensure modals close when clicking outside
    window.addEventListener('click', (event) => {
        const adminActionModalContent = adminActionModal?.querySelector('.modal-content');
        const signinModalContent = signinModal?.querySelector('.glass-card');
        const confirmationModal = document.getElementById('confirmation-modal');
        const confirmationModalContent = confirmationModal?.querySelector('.modal-content');

        if (adminActionModal && event.target === adminActionModal && (!adminActionModalContent || !adminActionModalContent.contains(event.target))) {
            closeModal(adminActionModal);
        }
        if (signinModal && event.target === signinModal && (!signinModalContent || !signinModalContent.contains(event.target))) {
            closeModal(signinModal);
        }
        if (confirmationModal && event.target === confirmationModal && (!confirmationModalContent || !confirmationModalContent.contains(event.target))) {
            closeModal(confirmationModal);
        }
    });
});

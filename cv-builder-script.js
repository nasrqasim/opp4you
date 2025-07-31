 document.addEventListener('DOMContentLoaded', () => {
    // --- CV Form Elements ---
    const cvForm = document.getElementById('cv-form');
    const fullNameInput = document.getElementById('full-name');
    const jobTitleHeaderInput = document.getElementById('job-title-header');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const cityCountryInput = document.getElementById('city-country');
    const linkedinInput = document.getElementById('linkedin');
    const portfolioInput = document.getElementById('portfolio');
    const profileImageUploadInput = document.getElementById('profile-image-upload');
    let profileImageBase64 = ''; // To store the base64 string of the uploaded image

    const summaryInput = document.getElementById('summary');

    // Dynamic Sections
    const educationEntriesDiv = document.getElementById('education-entries');
    const addEducationBtn = document.getElementById('add-education');
    const experienceEntriesDiv = document.getElementById('experience-entries');
    const addExperienceBtn = document.getElementById('add-experience');
    const projectEntriesDiv = document.getElementById('project-entries');
    const addProjectBtn = document.getElementById('add-project');
    const certificationEntriesDiv = document.getElementById('certification-entries');
    const addCertificationBtn = document.getElementById('add-certification');
    const volunteerEntriesDiv = document.getElementById('volunteer-entries');
    const addVolunteerBtn = document.getElementById('add-volunteer');
    const languageEntriesDiv = document.getElementById('language-entries');
    const addLanguageBtn = document.getElementById('add-language');

    const hardSkillsInput = document.getElementById('hard-skills');
    const softSkillsInput = document.getElementById('soft-skills');
    const hobbiesInput = document.getElementById('hobbies');
    const referencesInput = document.getElementById('references');

    const generatePdfBtn = document.getElementById('generate-pdf-btn');
    const generateDocxBtn = document.getElementById('generate-docx-btn');
    const cvPreviewArea = document.getElementById('cv-preview-area');

    const templateRadios = document.querySelectorAll('input[name="cv-template"]');

    // --- Emma Johnson's CV Data (for Template 4 default) ---
    const emmaJohnsonData = {
        fullName: "Emma Johnson",
        jobTitleHeader: "Dynamic and Innovative Engineer",
        email: "emma.johnson@email.com",
        phone: "+44 7890 123456",
        cityCountry: "Oxford, OX2 6ST",
        linkedin: "https://linkedin.com/in/emmajohnson",
        portfolio: "https://emmajohnson.com",
        profileImageUrl: "", // Placeholder, would be a base64 string if uploaded
        summary: "A dynamic and innovative engineer with a passion for problem-solving and a commitment to sustainable solutions. Dedicated to applying technical skills and creativity to tackle complex engineering challenges and contribute to advancements in the field.",
        education: [
            {
                degree: "MEng: Engineering Science – Civil Engineering",
                institution: "University of Oxford",
                location: "Oxford",
                startDate: "Sep 2020",
                endDate: "2024",
                grades: "Thesis Title: “Innovations in Sustainable Infrastructure Development”", // Using grades for thesis title
                description: "Focused on advanced structural analysis and sustainable material science. Achieved First Class Honours."
            },
            {
                degree: "BEng (Hons): Civil Engineering",
                institution: "University of Birmingham",
                location: "Birmingham",
                startDate: "Sep 2018",
                endDate: "2021",
                grades: "Upper Second Class Honours (2:1)",
                description: "Key modules included fluid mechanics, geotechnical engineering, and structural design."
            }
        ],
        experience: [
            {
                title: "Structural Engineering Intern",
                company: "Smithson Engineers Ltd.",
                location: "London",
                startDate: "June 2024",
                endDate: "August 2024",
                description: "- Assisted in structural analysis and design calculations for various construction projects, improving efficiency by 15%.\n- Contributed to the preparation of engineering drawings and specifications using AutoCAD and Revit.\n- Participated in site visits and gained practical experience in construction methodologies."
            },
            {
                title: "Research Assistant",
                company: "Oxford Centre for Sustainable Engineering",
                location: "Oxford",
                startDate: "Jan 2023",
                endDate: "May 2024",
                description: "- Conducted research on sustainable materials and construction techniques for infrastructure projects.\n- Assisted in data collection, analysis, and report writing for research publications, contributing to two peer-reviewed articles.\n- Collaborated with a team of senior researchers on a grant-funded project."
            }
        ],
        hardSkills: ["Structural Analysis", "AutoCAD", "Revit", "SAP2000", "ETABS", "GIS", "MATLAB", "Python (basic)", "Project Management", "Sustainable Design"],
        softSkills: ["Problem-Solving", "Communication", "Teamwork", "Collaboration", "Critical Thinking", "Adaptability", "Time Management", "Attention to Detail", "Report Writing"],
        projects: [
            {
                name: "Smart City Infrastructure Design",
                tools: "AutoCAD, ArcGIS, Civil 3D",
                link: "https://example.com/smart-city-project",
                description: "- Led a university project to design a sustainable infrastructure plan for a hypothetical smart city.\n- Integrated renewable energy solutions and efficient waste management systems.\n- Presented findings to a panel of industry experts, receiving commendation for innovative approaches."
            }
        ],
        certifications: [
            { name: "Autodesk Certified Professional (AutoCAD)", organization: "Autodesk", issueDate: "Mar 2023" },
            { name: "Certified Sustainable Design Professional", organization: "Green Building Council", issueDate: "Nov 2023" }
        ],
        volunteerWork: [
            {
                role: "Construction Volunteer",
                organization: "Habitat for Humanity",
                duration: "Summers 2019, 2020",
                description: "- Contributed to building affordable homes for underprivileged families.\n- Gained hands-on experience in various construction tasks including framing, roofing, and interior finishing.\n- Fostered teamwork and community spirit among volunteers."
            }
        ],
        languages: [
            { name: "English", proficiency: "Native" },
            { name: "French", proficiency: "Intermediate" }
        ],
        hobbies: ["Hiking", "Photography", "Reading non-fiction", "Sustainable living practices"],
        references: "Available upon request."
    };

    // --- Helper Functions for Dynamic Sections ---

    /**
     * Creates an input group for education entries.
     * @param {object} [data={}] - Pre-fill data for the fields.
     * @returns {HTMLElement} - The created div element.
     */
    function createEducationEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'education-entry glass-card p-4 rounded-md space-y-2 relative';
        div.innerHTML = `
            <button type="button" class="remove-item-btn absolute top-2 right-2">&times;</button>
            <div>
                <label class="block text-sm font-medium mb-1">Degree / Certification</label>
                <input type="text" class="education-degree" value="${data.degree || ''}" placeholder="e.g., Bachelor of Science in Computer Science" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Institution Name</label>
                <input type="text" class="education-institution" value="${data.institution || ''}" placeholder="e.g., University of Example" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">City, Country</label>
                <input type="text" class="education-location" value="${data.location || ''}" placeholder="e.g., London, UK">
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium mb-1">Start Date</label>
                    <input type="text" class="education-start-date" value="${data.startDate || ''}" placeholder="e.g., Sep 2018">
                </div>
                <div>
                    <label class="block text-sm font-medium mb-1">End Date (or Expected)</label>
                    <input type="text" class="education-end-date" value="${data.endDate || ''}" placeholder="e.g., May 2022">
                </div>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Grades (Optional)</label>
                <input type="text" class="education-grades" value="${data.grades || ''}" placeholder="e.g., 3.8 GPA">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Description (Optional)</label>
                <textarea class="education-description" rows="2" placeholder="Relevant coursework, honors, etc.">${data.description || ''}</textarea>
            </div>
        `;
        div.querySelector('.remove-item-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', updatePreview));
        return div;
    }

    /**
     * Creates an input group for experience entries.
     * @param {object} [data={}] - Pre-fill data for the fields.
     * @returns {HTMLElement} - The created div element.
     */
    function createExperienceEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'experience-entry glass-card p-4 rounded-md space-y-2 relative';
        div.innerHTML = `
            <button type="button" class="remove-item-btn absolute top-2 right-2">&times;</button>
            <div>
                <label class="block text-sm font-medium mb-1">Job Title</label>
                <input type="text" class="experience-title" value="${data.title || ''}" placeholder="e.g., Software Engineer" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Company</label>
                <input type="text" class="experience-company" value="${data.company || ''}" placeholder="e.g., Tech Innovations Inc." required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Location</label>
                <input type="text" class="experience-location" value="${data.location || ''}" placeholder="e.g., San Francisco, CA" required>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium mb-1">Start Date</label>
                    <input type="text" class="experience-start-date" value="${data.startDate || ''}" placeholder="e.g., Jun 2022" required>
                </div>
                <div>
                    <label class="block text-sm font-medium mb-1">End Date (or "Present")</label>
                    <input type="text" class="experience-end-date" value="${data.endDate || ''}" placeholder="e.g., Present" required>
                </div>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Responsibilities/Achievements (one per line)</label>
                <textarea class="experience-description" rows="4" placeholder="- Developed responsive web applications&#10;- Collaborated with cross-functional teams">${data.description || ''}</textarea>
            </div>
        `;
        div.querySelector('.remove-item-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', updatePreview));
        return div;
    }

    /**
     * Creates an input group for project entries.
     * @param {object} [data={}] - Pre-fill data for the fields.
     * @returns {HTMLElement} - The created div element.
     */
    function createProjectEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'project-entry glass-card p-4 rounded-md space-y-2 relative';
        div.innerHTML = `
            <button type="button" class="remove-item-btn absolute top-2 right-2">&times;</button>
            <div>
                <label class="block text-sm font-medium mb-1">Title of Project</label>
                <input type="text" class="project-name" value="${data.name || ''}" placeholder="e.g., E-commerce Platform Redesign" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Tools Used (comma-separated)</label>
                <input type="text" class="project-tools" value="${data.tools || ''}" placeholder="e.g., React, Node.js, MongoDB">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Project Link (Optional)</label>
                <input type="url" class="project-link" value="${data.link || ''}" placeholder="https://github.com/yourproject">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Brief Description or Outcome (one per line)</label>
                <textarea class="project-description" rows="3" placeholder="- Implemented user authentication&#10;- Designed database schema">${data.description || ''}</textarea>
            </div>
        `;
        div.querySelector('.remove-item-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', updatePreview));
        return div;
    }

    /**
     * Creates an input group for certification entries.
     * @param {object} [data={}] - Pre-fill data for the fields.
     * @returns {HTMLElement} - The created div element.
     */
    function createCertificationEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'certification-entry glass-card p-4 rounded-md space-y-2 relative';
        div.innerHTML = `
            <button type="button" class="remove-item-btn absolute top-2 right-2">&times;</button>
            <div>
                <label class="block text-sm font-medium mb-1">Course/Certification Title</label>
                <input type="text" class="certification-name" value="${data.name || ''}" placeholder="e.g., AWS Certified Developer" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Platform/Institute</label>
                <input type="text" class="certification-organization" value="${data.organization || ''}" placeholder="e.g., Amazon Web Services">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Completion Date (Optional)</label>
                <input type="text" class="certification-issue-date" value="${data.issueDate || ''}" placeholder="e.g., Jan 2023">
            </div>
        `;
        div.querySelector('.remove-item-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', updatePreview));
        return div;
    }

    /**
     * Creates an input group for volunteer work entries.
     * @param {object} [data={}] - Pre-fill data for the fields.
     * @returns {HTMLElement} - The created div element.
     */
    function createVolunteerEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'volunteer-entry glass-card p-4 rounded-md space-y-2 relative';
        div.innerHTML = `
            <button type="button" class="remove-item-btn absolute top-2 right-2">&times;</button>
            <div>
                <label class="block text-sm font-medium mb-1">Role</label>
                <input type="text" class="volunteer-role" value="${data.role || ''}" placeholder="e.g., Event Coordinator" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Organization</label>
                <input type="text" class="volunteer-organization" value="${data.organization || ''}" placeholder="e.g., Local Community Center" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Location & Duration</label>
                <input type="text" class="volunteer-duration" value="${data.duration || ''}" placeholder="e.g., New York | Jan 2022 - Dec 2022">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Description of contributions (one per line)</label>
                <textarea class="volunteer-description" rows="3" placeholder="- Organized weekly outreach programs&#10;- Managed social media campaigns">${data.description || ''}</textarea>
            </div>
        `;
        div.querySelector('.remove-item-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', updatePreview));
        return div;
    }

    /**
     * Creates an input group for language entries.
     * @param {object} [data={}] - Pre-fill data for the fields.
     * @returns {HTMLElement} - The created div element.
     */
    function createLanguageEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'language-entry glass-card p-4 rounded-md space-y-2 relative';
        div.innerHTML = `
            <button type="button" class="remove-item-btn absolute top-2 right-2">&times;</button>
            <div>
                <label class="block text-sm font-medium mb-1">Language</label>
                <input type="text" class="language-name" value="${data.name || ''}" placeholder="e.g., English" required>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Proficiency</label>
                <input type="text" class="language-proficiency" value="${data.proficiency || ''}" placeholder="e.g., Native, Fluent, Intermediate">
            </div>
        `;
        div.querySelector('.remove-item-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
        div.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', updatePreview));
        return div;
    }

    // --- Add Item Buttons Event Listeners ---
    addEducationBtn.addEventListener('click', () => {
        educationEntriesDiv.appendChild(createEducationEntry());
        updatePreview();
    });
    addExperienceBtn.addEventListener('click', () => {
        experienceEntriesDiv.appendChild(createExperienceEntry());
        updatePreview();
    });
    addProjectBtn.addEventListener('click', () => {
        projectEntriesDiv.appendChild(createProjectEntry());
        updatePreview();
    });
    addCertificationBtn.addEventListener('click', () => {
        certificationEntriesDiv.appendChild(createCertificationEntry());
        updatePreview();
    });
    addVolunteerBtn.addEventListener('click', () => {
        volunteerEntriesDiv.appendChild(createVolunteerEntry());
        updatePreview();
    });
    addLanguageBtn.addEventListener('click', () => {
        languageEntriesDiv.appendChild(createLanguageEntry());
        updatePreview();
    });

    // --- Profile Image Upload Handler ---
    profileImageUploadInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                profileImageBase64 = e.target.result; // Store Base64 string
                updatePreview();
            };
            reader.readAsDataURL(file); // Read file as Base64
        } else {
            profileImageBase64 = ''; // Clear image if no file selected
            updatePreview();
        }
    });


    // --- Data Collection Function ---
    function collectCvData() {
        const education = [];
        document.querySelectorAll('.education-entry').forEach(entryDiv => {
            education.push({
                degree: entryDiv.querySelector('.education-degree').value,
                institution: entryDiv.querySelector('.education-institution').value,
                location: entryDiv.querySelector('.education-location').value,
                startDate: entryDiv.querySelector('.education-start-date').value,
                endDate: entryDiv.querySelector('.education-end-date').value,
                grades: entryDiv.querySelector('.education-grades').value,
                description: entryDiv.querySelector('.education-description').value
            });
        });

        const experience = [];
        document.querySelectorAll('.experience-entry').forEach(entryDiv => {
            experience.push({
                title: entryDiv.querySelector('.experience-title').value,
                company: entryDiv.querySelector('.experience-company').value,
                location: entryDiv.querySelector('.experience-location').value,
                startDate: entryDiv.querySelector('.experience-start-date').value,
                endDate: entryDiv.querySelector('.experience-end-date').value,
                description: entryDiv.querySelector('.experience-description').value
            });
        });

        const projects = [];
        document.querySelectorAll('.project-entry').forEach(entryDiv => {
            projects.push({
                name: entryDiv.querySelector('.project-name').value,
                tools: entryDiv.querySelector('.project-tools').value,
                link: entryDiv.querySelector('.project-link').value,
                description: entryDiv.querySelector('.project-description').value
            });
        });

        const certifications = [];
        document.querySelectorAll('.certification-entry').forEach(entryDiv => {
            certifications.push({
                name: entryDiv.querySelector('.certification-name').value,
                organization: entryDiv.querySelector('.certification-organization').value,
                issueDate: entryDiv.querySelector('.certification-issue-date').value
            });
        });

        const volunteerWork = [];
        document.querySelectorAll('.volunteer-entry').forEach(entryDiv => {
            volunteerWork.push({
                role: entryDiv.querySelector('.volunteer-role').value,
                organization: entryDiv.querySelector('.volunteer-organization').value,
                duration: entryDiv.querySelector('.volunteer-duration').value,
                description: entryDiv.querySelector('.volunteer-description').value
            });
        });

        const languages = [];
        document.querySelectorAll('.language-entry').forEach(entryDiv => {
            languages.push({
                name: entryDiv.querySelector('.language-name').value,
                proficiency: entryDiv.querySelector('.language-proficiency').value
            });
        });

        return {
            fullName: fullNameInput.value,
            jobTitleHeader: jobTitleHeaderInput.value,
            email: emailInput.value,
            phone: phoneInput.value,
            cityCountry: cityCountryInput.value,
            linkedin: linkedinInput.value,
            portfolio: portfolioInput.value,
            profileImageUrl: profileImageBase64, // Use the Base64 string
            summary: summaryInput.value,
            education: education,
            experience: experience,
            hardSkills: hardSkillsInput.value.split(',').map(s => s.trim()).filter(s => s),
            softSkills: softSkillsInput.value.split(',').map(s => s.trim()).filter(s => s),
            projects: projects,
            certifications: certifications,
            volunteerWork: volunteerWork,
            languages: languages,
            hobbies: hobbiesInput.value.split(',').map(s => s.trim()).filter(s => s),
            references: referencesInput.value
        };
    }

    // --- Template Rendering Functions (No changes to these, as they define the HTML structure) ---
    function renderTemplate1(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;


        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree} - ${edu.institution}</h3>
                <p>${edu.location ? `${edu.location} | ` : ''}${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>Grades: ${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title} at ${exp.company}</h3>
                <p>${exp.location} | ${exp.startDate} - ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0) {
            skillsHtml += `<p><strong>Hard Skills:</strong> ${hardSkills.join(', ')}</p>`;
        }
        if (softSkills.length > 0) {
            skillsHtml += `<p><strong>Soft Skills:</strong> ${softSkills.join(', ')}</p>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name} ${proj.link ? `<a href="${proj.link}" target="_blank" style="color: #2563eb; text-decoration: underline; font-size: 0.9em;">(Link)</a>` : ''}</h3>
                ${proj.tools ? `<p>Tools: ${proj.tools}</p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} at ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';

        return `
            <div class="cv-template-1">
                <h1>${fullName}</h1>
                ${jobTitleHeader ? `<p class="text-center text-gray-600">${jobTitleHeader}</p>` : ''}
                <p class="contact-info">${contactInfoHtml}</p>
                <hr style="border-top: 1px solid #eee; margin: 1.5rem 0;">

                ${summary ? `<h2>Professional Summary</h2><p>${summary}</p>` : ''}
                
                ${skillsHtml ? `<h2>Skills</h2><div class="skills-list">${skillsHtml}</div>` : ''}

                ${experienceHtml ? `<h2>Experience</h2>${experienceHtml}` : ''}

                ${educationHtml ? `<h2>Education</h2>${educationHtml}` : ''}

                ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                ${certificationHtml ? `<h2>Certifications / Courses</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2>Volunteer Work / Extracurricular Activities</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2>Languages</h2>${languageHtml}` : ''}

                ${hobbiesHtml ? `<h2>Hobbies & Interests</h2>${hobbiesHtml}` : ''}

                ${references ? `<h2>References</h2><p>${references}</p>` : ''}
            </div>
        `;
    }

    function renderTemplate2(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span><i class="fas fa-phone mr-1"></i> ${phone}</span>`;
        if (email) contactInfoHtml += `<span><i class="fas fa-envelope mr-1"></i> ${email}</span>`;
        if (cityCountry) contactInfoHtml += `<span><i class="fas fa-map-marker-alt mr-1"></i> ${cityCountry}</span>`;
        if (linkedin) contactInfoHtml += `<span><i class="fab fa-linkedin mr-1"></i> <a href="${linkedin}" target="_blank" class="text-blue-600">${linkedin.split('/').pop()}</a></span>`;
        if (portfolio) contactInfoHtml += `<span><i class="fas fa-globe mr-1"></i> <a href="${portfolio}" target="_blank" class="text-blue-600">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;


        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree} - ${edu.institution}</h3>
                <p class="sub-info">${edu.location ? `${edu.location} | ` : ''}${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>Grades: ${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title} – ${exp.company}</h3>
                <p class="sub-info">${exp.location} | ${exp.startDate} – ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<div class="skills-list">`;
            skillsHtml += hardSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += softSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name}</h3>
                ${proj.tools ? `<p>Tools Used: ${proj.tools}</p>` : ''}
                ${proj.link ? `<p><a href="${proj.link}" target="_blank" class="text-blue-600 hover:underline">Project Link</a></p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} – ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies & Interests:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';


        return `
            <div class="cv-template-2">
                <div class="header-section">
                    <div class="header-left">
                        <h1>${fullName}</h1>
                        ${jobTitleHeader ? `<p>${jobTitleHeader}</p>` : ''}
                    </div>
                    <div class="header-right">
                        ${contactInfoHtml}
                    </div>
                </div>

                ${summary ? `<h2>Professional Summary</h2><p>${summary}</p>` : ''}
                
                ${experienceHtml ? `<h2>Work Experience / Internships</h2>${experienceHtml}` : ''}

                ${educationHtml ? `<h2>Education</h2>${educationHtml}` : ''}

                ${skillsHtml ? `<h2>Skills</h2>${skillsHtml}` : ''}

                ${projectHtml ? `<h2>Projects / Academic Projects</h2>${projectHtml}` : ''}

                ${certificationHtml ? `<h2>Certifications / Courses</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2>Volunteer Work / Extracurricular Activities</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2>Languages</h2>${languageHtml}` : ''}

                ${hobbiesHtml ? `<h2>Hobbies & Interests</h2>${hobbiesHtml}` : ''}

                ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
            </div>
        `;
    }

    function renderTemplate3(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, profileImageUrl, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = `
            ${phone ? `<div><i class="fas fa-phone"></i> ${phone}</div>` : ''}
            ${email ? `<div><i class="fas fa-envelope"></i> ${email}</div>` : ''}
            ${cityCountry ? `<div><i class="fas fa-map-marker-alt"></i> ${cityCountry}</div>` : ''}
            ${linkedin ? `<div><i class="fab fa-linkedin"></i> <a href="${linkedin}" target="_blank" class="text-blue-600">${linkedin.split('/').pop()}</a></div>` : ''}
            ${portfolio ? `<div><i class="fas fa-globe"></i> <a href="${portfolio}" target="_blank" class="text-blue-600">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></div>` : ''}
        `;

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree}</h3>
                <p>${edu.institution}</p>
                <p>${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>Grades: ${edu.grades}</p>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0) {
            skillsHtml += `<div class="skills-list">`;
            skillsHtml += hardSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }
        if (softSkills.length > 0) {
            skillsHtml += `<div class="skills-list mt-2">`;
            skillsHtml += softSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title}</h3>
                <p>${exp.company} | ${exp.location}</p>
                <p>${exp.startDate} - ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name}</h3>
                ${proj.tools ? `<p>Tools: ${proj.tools}</p>` : ''}
                ${proj.link ? `<p><a href="${proj.link}" target="_blank" class="text-blue-600 hover:underline">Project Link</a></p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li></li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role}</h3>
                <p>${vol.organization}</p>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-3">
                <div class="left-column">
                    ${profileImageUrl ? `<img src="${profileImageUrl}" alt="Profile" class="profile-image">` : ''}
                    <h1>${fullName}</h1>
                    ${jobTitleHeader ? `<p class="job-title">${jobTitleHeader}</p>` : ''}
                    
                    ${contactInfoHtml ? `<h2>Contact</h2><div class="contact-info">${contactInfoHtml}</div>` : ''}

                    ${educationHtml ? `<h2>Education</h2>${educationHtml}` : ''}

                    ${skillsHtml ? `<h2>Skills</h2>${skillsHtml}` : ''}
                    
                    ${languageHtml ? `<h2>Languages</h2>${languageHtml}` : ''}

                </div>
                <div class="right-column">
                    ${summary ? `<h2>Professional Summary</h2><p>${summary}</p>` : ''}
                    
                    ${experienceHtml ? `<h2>Work Experience</h2>${experienceHtml}` : ''}

                    ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                    ${certificationHtml ? `<h2>Certifications</h2>${certificationHtml}` : ''}

                    ${volunteerHtml ? `<h2>Volunteer Work</h2>${volunteerHtml}` : ''}

                    ${hobbiesHtml ? `<h2>Hobbies & Interests</h2>${hobbiesHtml}` : ''}

                    ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
                </div>
            </div>
        `;
    }

    // Template 4: Oxford Academic (based on Emma Johnson's data)
    function renderTemplate4(data) {
        const { fullName, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree}</h3>
                <p class="sub-info">${edu.institution}${edu.location ? `, ${edu.location}` : ''} | ${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title}</h3>
                <p class="sub-info">${exp.company}, ${exp.location} | ${exp.startDate} – ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<div class="skills-list">`;
            skillsHtml += hardSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += softSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name}</h3>
                ${proj.tools ? `<p>Tools Used: ${proj.tools}</p>` : ''}
                ${proj.link ? `<p><a href="${proj.link}" target="_blank" class="text-blue-600 hover:underline">Project Link</a></p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} at ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-4">
                <div class="header-section">
                    <h1>${fullName}</h1>
                    <p class="contact-info">${contactInfoHtml}</p>
                </div>

                ${summary ? `<div class="summary"><h2 class="section-title">Personal Statement</h2><p>${summary}</p></div>` : ''}
                
                ${experienceHtml ? `<h2 class="section-title">Professional Experience</h2>${experienceHtml}` : ''}

                ${educationHtml ? `<h2 class="section-title">Education</h2>${educationHtml}` : ''}

                ${skillsHtml ? `<h2 class="section-title">Skills</h2>${skillsHtml}` : ''}

                ${certificationHtml ? `<h2 class="section-title">Certifications</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2 class="section-title">Volunteer Experience</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2 class="section-title">Languages</h2>${languageHtml}` : ''}

                ${hobbiesHtml ? `<h2 class="section-title">Additional Information</h2>${hobbiesHtml}` : ''}

                ${referencesHtml ? `<h2 class="section-title">References</h2>${referencesHtml}` : ''}
            </div>
        `;
    }

    // Template 5: Harvard Classic (based on Harvard-Resume-Template.png)
    function renderTemplate5(data) {
        const { fullName, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.institution}</h3>
                <p class="sub-info">${edu.degree} | ${edu.location ? `${edu.location}, ` : ''}${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<ul>${edu.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.company}</h3>
                <p class="sub-info">${exp.title} | ${exp.location} | ${exp.startDate} – ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<ul class="skills-list">`;
            hardSkills.forEach(skill => { skillsHtml += `<li>${skill}</li>`; });
            softSkills.forEach(skill => { skillsHtml += `<li>${skill}</li>`; });
            skillsHtml += `</ul>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name}</h3>
                ${proj.tools ? `<p>Tools Used: ${proj.tools}</p>` : ''}
                ${proj.link ? `<p><a href="${proj.link}" target="_blank" class="text-blue-600 hover:underline">Project Link</a></p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} – ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-5">
                <h1>${fullName}</h1>
                <p class="contact-info">${contactInfoHtml}</p>

                ${summary ? `<h2 class="section-title">Summary</h2><p>${summary}</p>` : ''}
                
                ${educationHtml ? `<h2 class="section-title">Education</h2>${educationHtml}` : ''}

                ${experienceHtml ? `<h2 class="section-title">Experience</h2>${experienceHtml}` : ''}

                ${skillsHtml ? `<h2 class="section-title">Skills</h2>${skillsHtml}` : ''}

                ${projectHtml ? `<h2 class="section-title">Projects</h2>${projectHtml}` : ''}

                ${certificationHtml ? `<h2 class="section-title">Certifications</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2 class="section-title">Volunteer Experience</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2 class="section-title">Languages</h2>${languageHtml}` : ''}

                ${hobbiesHtml ? `<h2 class="section-title">Interests</h2>${hobbiesHtml}` : ''}

                ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
            </div>
        `;
    }

    // Template 6: Modern Two-Column (based on image_8601a3.png)
    function renderTemplate6(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, profileImageUrl, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = `
            ${phone ? `<div><i class="fas fa-phone"></i> ${phone}</div>` : ''}
            ${email ? `<div><i class="fas fa-envelope"></i> ${email}</div>` : ''}
            ${cityCountry ? `<div><i class="fas fa-map-marker-alt"></i> ${cityCountry}</div>` : ''}
            ${linkedin ? `<div><i class="fab fa-linkedin"></i> <a href="${linkedin}" target="_blank" class="text-blue-300">${linkedin.split('/').pop()}</a></div>` : ''}
            ${portfolio ? `<div><i class="fas fa-globe"></i> <a href="${portfolio}" target="_blank" class="text-blue-300">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></div>` : ''}
        `;

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<ul class="skills-list">`;
            hardSkills.forEach(skill => { skillsHtml += `<li>${skill}</li>`; });
            softSkills.forEach(skill => { skillsHtml += `<li>${skill}</li>`; });
            skillsHtml += `</ul>`;
        }

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree}</h3>
                <p class="sub-info">${edu.institution}${edu.location ? `, ${edu.location}` : ''} | ${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<ul>${edu.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title}</h3>
                <p class="sub-info">${exp.company}, ${exp.location} | ${exp.startDate} – ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name}</h3>
                ${proj.tools ? `<p>Tools Used: ${proj.tools}</p>` : ''}
                ${proj.link ? `<p><a href="${proj.link}" target="_blank" class="text-blue-600 hover:underline">Project Link</a></p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} – ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-6">
                <div class="left-column">
                    ${profileImageUrl ? `<img src="${profileImageUrl}" alt="Profile" class="profile-image">` : ''}
                    <h2 class="section-title">Contact</h2>
                    <div class="contact-info">
                        ${contactInfoHtml}
                    </div>

                    ${skillsHtml ? `<h2 class="section-title">Skills</h2>${skillsHtml}` : ''}
                    
                    ${languageHtml ? `<h2 class="section-title">Languages</h2>${languageHtml}` : ''}
                    
                    ${hobbiesHtml ? `<h2 class="section-title">Interests</h2>${hobbiesHtml}` : ''}
                </div>
                <div class="right-column">
                    <h1>${fullName}</h1>
                    ${jobTitleHeader ? `<p class="job-title-header">${jobTitleHeader}</p>` : ''}

                    ${summary ? `<div class="summary"><h2 class="section-title">Professional Summary</h2><p>${summary}</p></div>` : ''}
                    
                    ${experienceHtml ? `<h2 class="section-title">Work History</h2>${experienceHtml}` : ''}

                    ${educationHtml ? `<h2 class="section-title">Education</h2>${educationHtml}` : ''}

                    ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                    ${certificationHtml ? `<h2>Certifications</h2>${certificationHtml}` : ''}

                    ${volunteerHtml ? `<h2>Volunteer Experience</h2>${volunteerHtml}` : ''}

                    ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
                </div>
            </div>
        `;
    }

    // Template 7: Professional Timeline
    function renderTemplate7(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;

        let educationHtml = education.map(edu => `
            <div class="timeline-item education-item">
                <h3>${edu.degree} - ${edu.institution}</h3>
                <p class="sub-info">${edu.location ? `${edu.location} | ` : ''}${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="timeline-item experience-item">
                <h3>${exp.title} at ${exp.company}</h3>
                <p class="sub-info">${exp.location} | ${exp.startDate} - ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<div class="skills-list">`;
            skillsHtml += hardSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += softSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="timeline-item project-item">
                <h3>${proj.name} ${proj.link ? `<a href="${proj.link}" target="_blank" style="color: #2563eb; text-decoration: underline; font-size: 0.9em;">(Link)</a>` : ''}</h3>
                ${proj.tools ? `<p>Tools: ${proj.tools}</p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="timeline-item certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="timeline-item volunteer-item">
                <h3>${vol.role} at ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-7">
                <div class="timeline-line"></div>
                <div class="header-section">
                    <h1>${fullName}</h1>
                    ${jobTitleHeader ? `<p class="text-center text-gray-600">${jobTitleHeader}</p>` : ''}
                    <p class="contact-info">${contactInfoHtml}</p>
                </div>

                ${summary ? `<h2 class="section-title">Professional Summary</h2><p class="timeline-item summary">${summary}</p>` : ''}
                
                ${experienceHtml ? `<h2 class="section-title">Experience</h2>${experienceHtml}` : ''}

                ${educationHtml ? `<h2 class="section-title">Education</h2>${educationHtml}` : ''}

                ${skillsHtml ? `<h2 class="section-title">Skills</h2><div class="timeline-item skills-list">${skillsHtml}</div>` : ''}

                ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                ${certificationHtml ? `<h2>Certifications / Courses</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2>Volunteer Work / Extracurricular Activities</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2>Languages</h2><div class="timeline-item">${languageHtml}</div>` : ''}

                ${hobbiesHtml ? `<h2>Hobbies & Interests</h2><p class="timeline-item">${hobbiesHtml}</p>` : ''}

                ${referencesHtml ? `<h2>References</h2><p class="timeline-item">${referencesHtml}</p>` : ''}
            </div>
        `;
    }

    // Template 8: Skills-Focused
    function renderTemplate8(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree} - ${edu.institution}</h3>
                <p class="sub-info">${edu.location ? `${edu.location} | ` : ''}${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title} at ${exp.company}</h3>
                <p class="sub-info">${exp.location} | ${exp.startDate} - ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0) {
            skillsHtml += `<div class="skill-category"><h3>Technical Skills</h3><ul>`;
            skillsHtml += hardSkills.map(skill => `<li>${skill}</li>`).join('');
            skillsHtml += `</ul></div>`;
        }
        if (softSkills.length > 0) {
            skillsHtml += `<div class="skill-category"><h3>Soft Skills</h3><ul>`;
            softSkills.map(skill => `<li>${skill}</li>`).join('');
            skillsHtml += `</ul></div>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name} ${proj.link ? `<a href="${proj.link}" target="_blank" style="color: #2563eb; text-decoration: underline; font-size: 0.9em;">(Link)</a>` : ''}</h3>
                ${proj.tools ? `<p>Tools: ${proj.tools}</p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} at ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-8">
                <div class="header-section">
                    <h1>${fullName}</h1>
                    ${jobTitleHeader ? `<p class="job-title-header">${jobTitleHeader}</p>` : ''}
                    <p class="contact-info">${contactInfoHtml}</p>
                </div>

                ${summary ? `<h2 class="section-title">Professional Summary</h2><p>${summary}</p>` : ''}
                
                ${skillsHtml ? `<h2 class="section-title">Skills</h2><div class="skills-grid">${skillsHtml}</div>` : ''}

                ${experienceHtml ? `<h2 class="section-title">Experience</h2>${experienceHtml}` : ''}

                ${educationHtml ? `<h2 class="section-title">Education</h2>${educationHtml}` : ''}

                ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                ${certificationHtml ? `<h2>Certifications / Courses</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2>Volunteer Work / Extracurricular Activities</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2>Languages</h2><div class="language-list">${languageHtml}</div>` : ''}

                ${hobbiesHtml ? `<h2>Hobbies & Interests</h2>${hobbiesHtml}` : ''}

                ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
            </div>
        `;
    }

    // Template 9: Creative Header
    function renderTemplate9(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree} - ${edu.institution}</h3>
                <p class="sub-info">${edu.location ? `${edu.location} | ` : ''}${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title} at ${exp.company}</h3>
                <p class="sub-info">${exp.location} | ${exp.startDate} - ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<div class="skills-list">`;
            skillsHtml += hardSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += softSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name} ${proj.link ? `<a href="${proj.link}" target="_blank" style="color: #2563eb; text-decoration: underline; font-size: 0.9em;">(Link)</a>` : ''}</h3>
                ${proj.tools ? `<p>Tools: ${proj.tools}</p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} at ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        return `
            <div class="cv-template-9">
                <div class="header-band">
                    <h1>${fullName}</h1>
                    ${jobTitleHeader ? `<p class="job-title-header">${jobTitleHeader}</p>` : ''}
                    <p class="contact-info">${contactInfoHtml}</p>
                </div>
                <div class="main-content">
                    ${summary ? `<h2 class="section-title">Professional Summary</h2><p>${summary}</p>` : ''}
                    
                    ${experienceHtml ? `<h2>Experience</h2>${experienceHtml}` : ''}

                    ${educationHtml ? `<h2>Education</h2>${educationHtml}` : ''}

                    ${skillsHtml ? `<h2>Skills</h2>${skillsHtml}` : ''}

                    ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                    ${certificationHtml ? `<h2>Certifications / Courses</h2>${certificationHtml}` : ''}

                    ${volunteerHtml ? `<h2>Volunteer Work / Extracurricular Activities</h2>${volunteerHtml}` : ''}

                    ${languageHtml ? `<h2>Languages</h2><div class="language-list">${languageHtml}</div>` : ''}

                    ${hobbiesHtml ? `<h2>Hobbies & Interests</h2>${hobbiesHtml}` : ''}

                    ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
                </div>
            </div>
        `;
    }

    // Template 10: Academic Focus
    function renderTemplate10(data) {
        const { fullName, jobTitleHeader, email, phone, cityCountry, linkedin, portfolio, summary, education, experience, hardSkills, softSkills, projects, certifications, volunteerWork, languages, hobbies, references } = data;

        let contactInfoHtml = '';
        if (phone) contactInfoHtml += `<span>${phone}</span>`;
        if (email) contactInfoHtml += `<span>${email}</span>`;
        if (cityCountry) contactInfoHtml += `<span>${cityCountry}</span>`;
        if (linkedin) contactInfoHtml += `<span><a href="${linkedin}" target="_blank">${linkedin.replace(/(^\w+:|^)\/\//, '')}</a></span>`;
        if (portfolio) contactInfoHtml += `<span><a href="${portfolio}" target="_blank">${portfolio.replace(/(^\w+:|^)\/\//, '')}</a></span>`;

        let educationHtml = education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree} - ${edu.institution}</h3>
                <p class="sub-info">${edu.location ? `${edu.location} | ` : ''}${edu.startDate} - ${edu.endDate}</p>
                ${edu.grades ? `<p>${edu.grades}</p>` : ''}
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('');

        let experienceHtml = experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title} at ${exp.company}</h3>
                <p class="sub-info">${exp.location} | ${exp.startDate} - ${exp.endDate}</p>
                ${exp.description ? `<ul>${exp.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let skillsHtml = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHtml += `<div class="skills-list">`;
            skillsHtml += hardSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += softSkills.map(skill => `<span>${skill}</span>`).join('');
            skillsHtml += `</div>`;
        }

        let projectHtml = projects.map(proj => `
            <div class="project-item">
                <h3>${proj.name}</h3>
                ${proj.tools ? `<p>Tools Used: ${proj.tools}</p>` : ''}
                ${proj.link ? `<p><a href="${proj.link}" target="_blank" class="text-blue-600 hover:underline">Project Link</a></p>` : ''}
                ${proj.description ? `<ul>${proj.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let certificationHtml = certifications.map(cert => `
            <div class="certification-item">
                <h3>${cert.name}</h3>
                <p>${cert.organization} ${cert.issueDate ? `(${cert.issueDate})` : ''}</p>
            </div>
        `).join('');

        let volunteerHtml = volunteerWork.map(vol => `
            <div class="volunteer-item">
                <h3>${vol.role} at ${vol.organization}</h3>
                <p>${vol.duration}</p>
                ${vol.description ? `<ul>${vol.description.split('\n').map(line => `<li>${line.trim()}</li>`).join('')}</ul>` : ''}
            </div>
        `).join('');

        let languageHtml = languages.map(lang => `
            <div class="language-item">
                <p><strong>${lang.name}:</strong> ${lang.proficiency}</p>
            </div>
        `).join('');

        let hobbiesHtml = hobbies.length > 0 ? `<p><strong>Hobbies:</strong> ${hobbies.join(', ')}</p>` : '';
        let referencesHtml = references ? `<p>${references}</p>` : '';

        // Added a placeholder for publications for Academic Focus template
        const publications = [
            { title: "Innovations in Sustainable Infrastructure Development", authors: "E. Johnson", journal: "Journal of Sustainable Engineering", year: "2024" },
            { title: "Eco-Friendly Building Materials: A Comparative Study", authors: "E. Johnson, J. Smith", journal: "Environmental Science Quarterly", year: "2023" }
        ];
        let publicationsHtml = publications.map(pub => `
            <div class="publication-item">
                <strong>${pub.title}.</strong> ${pub.authors}. <em>${pub.journal}</em>, ${pub.year}.
            </div>
        `).join('');


        return `
            <div class="cv-template-10">
                <div class="header-section">
                    <h1>${fullName}</h1>
                    ${jobTitleHeader ? `<p class="text-center text-gray-600">${jobTitleHeader}</p>` : ''}
                    <p class="contact-info">${contactInfoHtml}</p>
                </div>

                ${summary ? `<h2 class="section-title">Personal Statement</h2><p>${summary}</p></div>` : ''}
                
                ${educationHtml ? `<h2 class="section-title">Education</h2>${educationHtml}` : ''}

                ${experienceHtml ? `<h2 class="section-title">Research & Professional Experience</h2>${experienceHtml}` : ''}

                ${publicationsHtml ? `<h2 class="section-title">Publications</h2>${publicationsHtml}` : ''}

                ${skillsHtml ? `<h2 class="section-title">Skills</h2>${skillsHtml}` : ''}

                ${projectHtml ? `<h2>Projects</h2>${projectHtml}` : ''}

                ${certificationHtml ? `<h2>Certifications / Courses</h2>${certificationHtml}` : ''}

                ${volunteerHtml ? `<h2>Volunteer Work / Extracurricular Activities</h2>${volunteerHtml}` : ''}

                ${languageHtml ? `<h2>Languages</h2>${languageHtml}` : ''}

                ${hobbiesHtml ? `<h2>Hobbies & Interests</h2>${hobbiesHtml}` : ''}

                ${referencesHtml ? `<h2>References</h2>${referencesHtml}` : ''}
            </div>
        `;
    }


    // --- Live Preview Update Function ---
    function updatePreview() {
        const cvData = collectCvData();
        const selectedTemplate = document.querySelector('input[name="cv-template"]:checked').value;

        cvPreviewArea.innerHTML = ''; // Clear previous content
        cvPreviewArea.className = 'cv-preview'; // Reset base class

        // Check if there's any data to display before showing the preview
        const hasData = Object.values(cvData).some(value => {
            if (Array.isArray(value)) {
                return value.length > 0;
            }
            return value !== '' && value !== 'Available upon request.';
        });

        if (!hasData) {
            cvPreviewArea.innerHTML = '<p class="text-center text-gray-500">Fill out the form and choose a template to see your CV preview here.</p>';
            return;
        }

        let generatedHtml = '';
        switch (selectedTemplate) {
            case 'template1':
                generatedHtml = renderTemplate1(cvData);
                cvPreviewArea.classList.add('cv-template-1');
                break;
            case 'template2':
                generatedHtml = renderTemplate2(cvData);
                cvPreviewArea.classList.add('cv-template-2');
                break;
            case 'template3':
                generatedHtml = renderTemplate3(cvData);
                cvPreviewArea.classList.add('cv-template-3');
                break;
            case 'template4':
                generatedHtml = renderTemplate4(cvData);
                cvPreviewArea.classList.add('cv-template-4');
                break;
            case 'template5':
                generatedHtml = renderTemplate5(cvData);
                cvPreviewArea.classList.add('cv-template-5');
                break;
            case 'template6':
                generatedHtml = renderTemplate6(cvData);
                cvPreviewArea.classList.add('cv-template-6');
                break;
            case 'template7':
                generatedHtml = renderTemplate7(cvData);
                cvPreviewArea.classList.add('cv-template-7');
                break;
            case 'template8':
                generatedHtml = renderTemplate8(cvData);
                cvPreviewArea.classList.add('cv-template-8');
                break;
            case 'template9':
                generatedHtml = renderTemplate9(cvData);
                cvPreviewArea.classList.add('cv-template-9');
                break;
            case 'template10':
                generatedHtml = renderTemplate10(cvData);
                cvPreviewArea.classList.add('cv-template-10');
                break;
            default:
                cvPreviewArea.innerHTML = '<p class="text-center text-red-500">Selected template not found.</p>';
        }
        cvPreviewArea.innerHTML = generatedHtml;
    }

    // --- Generate PDF Function ---
    generatePdfBtn.addEventListener('click', () => {
        const element = cvPreviewArea;
        const originalBodyOverflow = document.body.style.overflow;
        const originalPreviewStyles = {
            width: element.style.width,
            height: element.style.height,
            overflow: element.style.overflow,
            wordWrap: element.style.wordWrap,
            whiteSpace: element.style.whiteSpace,
            padding: element.style.padding,
            boxSizing: element.style.boxSizing
        };
        const originalLinkColors = [];
        const links = element.querySelectorAll('a');

        // Show "Generating PDF..." message
        const messageBox = document.createElement('div');
        messageBox.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[9999]';
        messageBox.innerHTML = `
            <div class="bg-white p-8 rounded-lg shadow-xl text-center max-w-sm mx-auto">
                <p class="text-gray-800 text-lg font-semibold mb-4">Generating PDF... Please wait.</p>
            </div>
        `;
        document.body.appendChild(messageBox);

        // Apply print-specific styles
        document.body.classList.add('print-mode'); // Add a class to body for global print styles
        document.body.style.overflow = 'hidden'; // Prevent scrolling during capture

        element.style.width = '7.5in'; // A4 width minus margins (approx)
        element.style.padding = '0.5in'; // Simulate page margins
        element.style.height = 'auto';
        element.style.overflow = 'visible';
        element.style.wordWrap = 'break-word';
        element.style.whiteSpace = 'normal';
        element.style.boxSizing = 'border-box'; // Ensure padding is included in width

        // Adjust font sizes and line heights for print if needed (example)
        element.style.fontSize = '10pt';
        element.style.lineHeight = '1.4';

        // Store original link colors and set for PDF
        links.forEach(link => {
            originalLinkColors.push({ link: link, color: link.style.color, textDecoration: link.style.textDecoration });
            link.style.color = '#2563eb'; // Tailwind blue-600
            link.style.textDecoration = 'underline';
        });

        // Add print-specific CSS rules for better page breaking
        const style = document.createElement('style');
        style.id = 'pdf-print-styles';
        style.innerHTML = `
            .cv-preview h1, .cv-preview h2, .cv-preview h3 {
                page-break-after: avoid;
                break-after: avoid;
            }
            .cv-preview .section-title {
                page-break-before: auto;
                break-before: auto;
                page-break-inside: avoid;
                break-inside: avoid;
            }
            .cv-preview .education-item, .cv-preview .experience-item, 
            .cv-preview .project-item, .cv-preview .certification-item,
            .cv-preview .volunteer-item, .cv-preview .language-item,
            .cv-preview .publication-item {
                page-break-inside: avoid;
                break-inside: avoid;
            }
            /* Ensure images don't break across pages */
            .cv-preview img {
                page-break-inside: avoid;
                break-inside: avoid;
            }
        `;
        document.head.appendChild(style);


        // Scroll to top to ensure all content is visible for html2canvas
        window.scrollTo(0, 0);

        // Give the browser a moment to apply styles and reflow
        setTimeout(() => {
            const opt = {
                margin:       0, // Margins handled by padding on cv-preview-area
                filename:     `${fullNameInput.value || 'Resume'}_${document.querySelector('input[name="cv-template"]:checked').value}.pdf`,
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { scale: 2, logging: true, dpi: 192, letterRendering: true, useCORS: true, scrollY: 0 },
                jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
            };

            html2pdf().set(opt).from(element).save().then(() => {
                // Remove message box
                messageBox.remove();
                // Show success message
                const successMessageBox = document.createElement('div');
                successMessageBox.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[9999]';
                successMessageBox.innerHTML = `
                    <div class="bg-white p-8 rounded-lg shadow-xl text-center max-w-sm mx-auto">
                        <p class="text-green-600 text-lg font-semibold mb-4">PDF generated successfully!</p>
                        <button class="bg-primary-purple text-white py-2 px-6 rounded-full hover:bg-light-purple transition duration-300" onclick="this.parentElement.parentElement.remove()">Close</button>
                    </div>
                `;
                document.body.appendChild(successMessageBox);

            }).catch(error => {
                // Remove message box
                messageBox.remove();
                console.error('Error generating PDF:', error);
                const errorMessageBox = document.createElement('div');
                errorMessageBox.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[9999]';
                errorMessageBox.innerHTML = `
                    <div class="bg-white p-8 rounded-lg shadow-xl text-center max-w-sm mx-auto">
                        <p class="text-red-600 text-lg font-semibold mb-4">Error generating PDF: ${error.message}. Please check console for details.</p>
                        <button class="bg-primary-purple text-white py-2 px-6 rounded-full hover:bg-light-purple transition duration-300" onclick="this.parentElement.parentElement.remove()">Close</button>
                    </div>
                `;
                document.body.appendChild(errorMessageBox);
            }).finally(() => {
                // Revert styles after PDF generation (or error)
                document.body.classList.remove('print-mode');
                document.body.style.overflow = originalBodyOverflow;
                Object.assign(element.style, originalPreviewStyles); // Revert all stored styles

                // Revert link styles
                originalLinkColors.forEach(item => {
                    item.link.style.color = item.color;
                    item.link.style.textDecoration = item.textDecoration;
                });

                // Remove temporary print styles from head
                const pdfPrintStyles = document.getElementById('pdf-print-styles');
                if (pdfPrintStyles) {
                    pdfPrintStyles.remove();
                }
            });
        }, 100); // Small delay to ensure styles are applied
    });

    // --- Generate DOCX Placeholder ---
    generateDocxBtn.addEventListener('click', () => {
        const messageBox = document.createElement('div');
        messageBox.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[9999]';
        messageBox.innerHTML = `
            <div class="bg-white p-8 rounded-lg shadow-xl text-center max-w-sm mx-auto">
                <p class="text-gray-800 text-lg font-semibold mb-4">DOCX generation is a complex feature typically requiring server-side processing for best results. This feature is coming soon!</p>
                <button class="bg-primary-purple text-white py-2 px-6 rounded-full hover:bg-light-purple transition duration-300" onclick="this.parentElement.parentElement.remove()">Got It</button>
            </div>
        `;
        document.body.appendChild(messageBox);
    });

    // --- Event Listeners for Live Preview ---
    cvForm.querySelectorAll('input:not([type="file"]), textarea').forEach(input => {
        input.addEventListener('input', updatePreview);
    });

    let currentTemplateValue = document.querySelector('input[name="cv-template"]:checked').value;

    templateRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            const newTemplateValue = radio.value;

            // Store current data before potentially clearing/loading new data
            const currentData = collectCvData();

            // Only load Emma Johnson's data if switching TO template4 AND it's not already template4
            if (newTemplateValue === 'template4' && currentTemplateValue !== 'template4') {
                fillFormWithData(emmaJohnsonData);
            }
            // Only clear form if switching FROM template4 to another template
            else if (currentTemplateValue === 'template4' && newTemplateValue !== 'template4') {
                clearForm();
            }
            // If switching between any other templates (not involving template4),
            // we re-fill the form with the *current* data to ensure persistence.
            // This handles cases like template1 -> template2.
            else if (newTemplateValue !== 'template4' && currentTemplateValue !== 'template4') {
                fillFormWithData(currentData); // Re-apply current data
            }

            currentTemplateValue = newTemplateValue; // Update the current template tracker
            updatePreview();
        });
    });

    // Function to fill the form with provided data
    function fillFormWithData(data) {
        fullNameInput.value = data.fullName || '';
        jobTitleHeaderInput.value = data.jobTitleHeader || '';
        emailInput.value = data.email || '';
        phoneInput.value = data.phone || '';
        cityCountryInput.value = data.cityCountry || '';
        linkedinInput.value = data.linkedin || '';
        portfolioInput.value = data.portfolio || '';
        profileImageBase64 = data.profileImageUrl || ''; // Set base64 string directly if available
        profileImageUploadInput.value = ''; // Clear file input visually

        summaryInput.value = data.summary || '';
        hardSkillsInput.value = (data.hardSkills || []).join(', ');
        softSkillsInput.value = (data.softSkills || []).join(', ');
        hobbiesInput.value = (data.hobbies || []).join(', ');
        referencesInput.value = data.references || '';

        // Clear and repopulate dynamic sections
        educationEntriesDiv.innerHTML = '';
        (data.education || []).forEach(edu => educationEntriesDiv.appendChild(createEducationEntry(edu)));

        experienceEntriesDiv.innerHTML = '';
        (data.experience || []).forEach(exp => experienceEntriesDiv.appendChild(createExperienceEntry(exp)));

        projectEntriesDiv.innerHTML = '';
        (data.projects || []).forEach(proj => projectEntriesDiv.appendChild(createProjectEntry(proj)));

        certificationEntriesDiv.innerHTML = '';
        (data.certifications || []).forEach(cert => certificationEntriesDiv.appendChild(createCertificationEntry(cert)));

        volunteerEntriesDiv.innerHTML = '';
        (data.volunteerWork || []).forEach(vol => volunteerEntriesDiv.appendChild(createVolunteerEntry(vol)));

        languageEntriesDiv.innerHTML = '';
        (data.languages || []).forEach(lang => languageEntriesDiv.appendChild(createLanguageEntry(lang)));
    }

    // Function to clear the form
    function clearForm() {
        fullNameInput.value = '';
        jobTitleHeaderInput.value = '';
        emailInput.value = '';
        phoneInput.value = '';
        cityCountryInput.value = '';
        linkedinInput.value = '';
        portfolioInput.value = '';
        profileImageUploadInput.value = ''; // Clear file input
        profileImageBase64 = ''; // Clear base64 image data

        summaryInput.value = '';
        hardSkillsInput.value = '';
        softSkillsInput.value = '';
        hobbiesInput.value = '';
        referencesInput.value = 'Available upon request.'; // Reset to default

        educationEntriesDiv.innerHTML = '';
        experienceEntriesDiv.innerHTML = '';
        projectEntriesDiv.innerHTML = '';
        certificationEntriesDiv.innerHTML = '';
        volunteerEntriesDiv.innerHTML = '';
        languageEntriesDiv.innerHTML = '';
    }


    // Initial setup: Select Template 1 by default and ensure the form is empty
    // This runs only once when the page loads.
    document.querySelector('input[name="cv-template"][value="template1"]').checked = true;
    clearForm(); // Start with a clean form
    updatePreview();


    // --- Mobile Menu Toggle (Copied from other pages for consistency) ---
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenuButton = document.getElementById('close-menu-button');
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu-link');

    const openMobileMenu = () => { mobileMenu.classList.remove('hidden'); document.body.style.overflow = 'hidden'; };
    const closeMobileMenu = () => { mobileMenu.classList.add('hidden'); document.body.style.overflow = ''; };

    if (mobileMenuButton) mobileMenuButton.addEventListener('click', openMobileMenu);
    if (closeMenuButton) closeMenuButton.addEventListener('click', closeMobileMenu);
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // --- Sign In / Sign Up Modal Logic (Copied from index.html for consistency) ---
    const signinModal = document.getElementById('signin-modal');
    const signupModal = document.getElementById('signup-modal');

    // Close Modals (using close-modal class from script.js)
    document.querySelectorAll('.close-modal').forEach(button => {
        button.addEventListener('click', (e) => {
            closeModal(e.target.closest('.modal'));
        });
    });

    // The actual sign-in/sign-up button listeners are now in script.js
    // and will open the modals via the functions imported from there.
});

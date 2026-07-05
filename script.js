// Replace with your actual Gemini API Key from Google AI Studio
const API_KEY = 'AQ.Ab8RN6IkORhYrJuMhVC3ePOC2dHXvgKZ0Ba2xYOSK1H-zVwYkg'; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

let chatHistory = JSON.parse(localStorage.getItem('dsa_history')) || [];

document.getElementById('ask-btn').addEventListener('click', async () => {
    const userInput = document.getElementById('user-input').value;
    const responseBox = document.getElementById('response-box');

    if (!userInput.trim()) {
        alert("Please enter a question first.");
        return;
    }

    // Show loading state
    responseBox.innerHTML = "<em>Analyzing your code / question...</em>";

    // --- PROMPT ENGINEERING ---
    // This hidden instruction forces the AI to only answer DSA questions
    // and reject general conversation, perfectly matching your required behavior.
   const toneInstruction = userTone === 'strict' 
        ? `You are a strict, expert DSA Instructor. Be blunt. If the user asks anything unrelated to coding, reply with a snarky dismissal.`
        : `You are a warm, encouraging, and highly supportive DSA Mentor. If the user asks anything unrelated to coding, gently guide them back to data structures.`;

    const systemInstruction = `
        ${toneInstruction}
        Your ONLY job is to help users with Data Structures and Algorithms.
        The user's preferred programming language is ${userLang}. Please provide all code examples and explain time/space complexity specifically in the context of ${userLang}.
        
        Here is the user's input: "${userInput}"
    `;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: systemInstruction }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Extract the text from the Gemini response structure
        const aiResponseText = data.candidates[0].content.parts[0].text;
        
        // Display the response
        responseBox.innerHTML = marked.parse(aiResponseText);

        // Save to history
        chatHistory.push({ question: userInput, answer: aiResponseText });
        localStorage.setItem('dsa_history', JSON.stringify(chatHistory));

    } catch (error) {
        console.error("Error calling AI API:", error);
        responseBox.innerHTML = "<span style='color: #ef4444;'>Failed to connect to the AI Instructor. Please check your API key and console logs.</span>";
    }
});

// --- NAVIGATION & HISTORY LOGIC ---
const navDashboard = document.getElementById('nav-dashboard');
const navHistory = document.getElementById('nav-history');
const qaSection = document.querySelector('.qa-section');
const responseSection = document.querySelector('.response-section');
const historySection = document.getElementById('history-section');
const historyContainer = document.getElementById('history-container');
const clearHistoryBtn = document.getElementById('clear-history-btn');

function renderHistory() {
    historyContainer.innerHTML = ''; // Clear current content
    
    if (chatHistory.length === 0) {
        historyContainer.innerHTML = '<p style="color: #94a3b8;">No history yet. Go to the dashboard and ask some DSA questions!</p>';
        return;
    }
    
    // Loop through history (in reverse so newest is on top) and create HTML
    [...chatHistory].reverse().forEach(item => {
        const historyDiv = document.createElement('div');
        historyDiv.className = 'history-item';
        historyDiv.innerHTML = `
            <div class="history-question">>_ Q: ${item.question}</div>
            <div class="history-answer response-box">${marked.parse(item.answer)}</div>
        `;
        historyContainer.appendChild(historyDiv);
    });
}

// Click listener for History Tab
navHistory.addEventListener('click', () => {
    navDashboard.classList.remove('active');
    navHistory.classList.add('active');
    
    qaSection.style.display = 'none';
    responseSection.style.display = 'none';
    historySection.style.display = 'block';
    playgroundSection.style.display = 'none';
    settingsSection.style.display = 'none';
    
    renderHistory();
});

// Click listener for Dashboard Tab
navDashboard.addEventListener('click', () => {
    navHistory.classList.remove('active');
    navDashboard.classList.add('active');
    
    historySection.style.display = 'none';
    qaSection.style.display = 'block';
    responseSection.style.display = 'block';
    playgroundSection.style.display = 'none';
    settingsSection.style.display = 'none';
});

// Click listener to Clear History
clearHistoryBtn.addEventListener('click', () => {
    if(confirm("Are you sure you want to delete all saved questions?")) {
        chatHistory = [];
        localStorage.removeItem('dsa_history');
        renderHistory();
    }
});

// --- TUTORIALS LOGIC ---
const navTutorials = document.getElementById('nav-tutorials');
const tutorialsSection = document.getElementById('tutorials-section');
const tutorialCards = document.querySelectorAll('.tutorial-card');

// Click listener for Tutorials Tab
navTutorials.addEventListener('click', () => {
    // Manage active states
    navDashboard.classList.remove('active');
    navHistory.classList.remove('active');
    navTutorials.classList.add('active');
    
    // Manage visibility
    qaSection.style.display = 'none';
    responseSection.style.display = 'none';
    historySection.style.display = 'none';
    tutorialsSection.style.display = 'block';
    playgroundSection.style.display = 'none';
    settingsSection.style.display = 'none';
});

// Update the existing Dashboard click listener to hide the tutorials section
navDashboard.addEventListener('click', () => {
    navHistory.classList.remove('active');
    navTutorials.classList.remove('active'); // Add this line
    navDashboard.classList.add('active');
    
    historySection.style.display = 'none';
    tutorialsSection.style.display = 'none'; // Add this line
    qaSection.style.display = 'block';
    responseSection.style.display = 'block';
    playgroundSection.style.display = 'none';
    settingsSection.style.display = 'none';
});

// Update the existing History click listener to hide the tutorials section
navHistory.addEventListener('click', () => {
    navDashboard.classList.remove('active');
    navTutorials.classList.remove('active'); // Add this line
    navHistory.classList.add('active');
    
    qaSection.style.display = 'none';
    responseSection.style.display = 'none';
    tutorialsSection.style.display = 'none'; // Add this line
    historySection.style.display = 'block';
    playgroundSection.style.display = 'none';
    settingsSection.style.display = 'none';
    
    renderHistory();
});

// Handle clicking a tutorial card
tutorialCards.forEach(card => {
    card.addEventListener('click', () => {
        const topic = card.getAttribute('data-topic');
        
        // Switch back to dashboard
        navDashboard.click();
        
        // Auto-fill the prompt
        document.getElementById('user-input').value = `I need a crash course on ${topic} in C++. Explain the core concepts, provide a standard implementation code snippet, and explain the time/space complexity.`;
        
        // Auto-click the ask button
        document.getElementById('ask-btn').click();
    });
});

// --- PLAYGROUND LOGIC ---
const navPlayground = document.getElementById('nav-playground');
const playgroundSection = document.getElementById('playground-section');

// 1. Navigation Logic for Playground
navPlayground.addEventListener('click', () => {
    document.querySelectorAll('nav ul li').forEach(li => li.classList.remove('active'));
    navPlayground.classList.add('active');
    
    qaSection.style.display = 'none';
    responseSection.style.display = 'none';
    historySection.style.display = 'none';
    tutorialsSection.style.display = 'none';
    playgroundSection.style.display = 'block';
    settingsSection.style.display = 'none';
});

// 2. Update existing Navigation Listeners (Add these lines to your older listeners!)
// You MUST add `playgroundSection.style.display = 'none';` to the click listeners 
// for navDashboard, navHistory, and navTutorials so the playground hides when you leave it.

// 3. Playground API Call
document.getElementById('review-btn').addEventListener('click', async () => {
    const codeInput = document.getElementById('code-input').value;
    const reviewResponseBox = document.getElementById('review-response-box');

    if (!codeInput.trim()) {
        alert("Paste some code first!");
        return;
    }

    reviewResponseBox.innerHTML = "<em>Analyzing syntax and complexity...</em>";

    // Different Prompt Engineering for Code Review
    const reviewInstruction = `
        You are a strict, senior C++ Code Reviewer. 
        The user has submitted the following code. 
        Your job is to:
        1. Identify any syntax errors or logical bugs.
        2. Strictly evaluate the Time and Space Complexity (Big O).
        3. Suggest a more optimized approach if one exists.
        4. Be blunt and highlight bad naming conventions or poor practices.
        
        If the input is not code, reject it strictly.
        
        User's Code:
        \`\`\`cpp
        ${codeInput}
        \`\`\`
    `;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: reviewInstruction }] }]
            })
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        const aiResponseText = data.candidates[0].content.parts[0].text;
        
        // Parse with Marked.js for pretty formatting
        reviewResponseBox.innerHTML = marked.parse(aiResponseText);

    } catch (error) {
        console.error("Error:", error);
        reviewResponseBox.innerHTML = "<span style='color: #ef4444;'>Review failed. Check console.</span>";
    }
});

// --- SETTINGS LOGIC ---
const navSettings = document.getElementById('nav-settings');
const settingsSection = document.getElementById('settings-section');
const langSelect = document.getElementById('language-select');
const toneSelect = document.getElementById('tone-select');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const settingsMsg = document.getElementById('settings-msg');

// Load saved settings on startup
let userLang = localStorage.getItem('dsa_lang') || 'C++';
let userTone = localStorage.getItem('dsa_tone') || 'strict';
langSelect.value = userLang;
toneSelect.value = userTone;

// Navigation Listener
navSettings.addEventListener('click', () => {
    document.querySelectorAll('nav ul li').forEach(li => li.classList.remove('active'));
    navSettings.classList.add('active');
    
    qaSection.style.display = 'none';
    responseSection.style.display = 'none';
    historySection.style.display = 'none';
    tutorialsSection.style.display = 'none';
    playgroundSection.style.display = 'none';
    settingsSection.style.display = 'block';
});

// Save Settings Listener
saveSettingsBtn.addEventListener('click', () => {
    userLang = langSelect.value;
    userTone = toneSelect.value;
    localStorage.setItem('dsa_lang', userLang);
    localStorage.setItem('dsa_tone', userTone);
    
    settingsMsg.style.display = 'block';
    setTimeout(() => settingsMsg.style.display = 'none', 3000);
});
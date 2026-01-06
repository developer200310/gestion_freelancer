// Chatbot Variables
let chatState = {
    userId: null,
    userName: null,
    isOpen: false,
    messageCount: 0,
    conversationActive: false
};

// Initialize chatbot
function initializeChatbot() {
    // Get or create user ID
    let userId = localStorage.getItem('chatbot_user_id');
    if (!userId) {
        userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('chatbot_user_id', userId);
    }

    chatState.userId = userId;

    // Get user name from localStorage or auth
    const userJson = localStorage.getItem('user');
    if (userJson) {
        try {
            const user = JSON.parse(userJson);
            chatState.userName = user.username || user.name || 'User';
        } catch (e) {
            chatState.userName = 'Guest';
        }
    } else {
        chatState.userName = localStorage.getItem('user_name') || 'Guest';
    }

    // Load chat history
    loadChatHistory();

    // Show initial greeting
    showInitialGreeting();

    // Load chat window state
    const chatWasOpen = localStorage.getItem('chatbot_open') === 'true';
    if (chatWasOpen) {
        toggleChatbot();
    }
}

// Show initial greeting message
function showInitialGreeting() {
    const historyDiv = document.getElementById('chatHistory');

    // Check if greeting already exists
    if (historyDiv.innerHTML.trim() === '') {
        const greeting = document.createElement('div');
        greeting.className = 'chat-message bot-message';
        greeting.innerHTML = `<p>Hello <strong>${chatState.userName}</strong>! How can I help you today?</p>`;
        historyDiv.appendChild(greeting);
    }

    // Show user greeting
    const userGreetingDiv = document.getElementById('userGreeting');
    userGreetingDiv.innerHTML = `<p class="user-greeting">Welcome back, <strong>${chatState.userName}</strong>!</p>`;
}

// Load chat history from backend
async function loadChatHistory() {
    try {
        const response = await fetch(`/api/chatbot/history/${chatState.userId}`);
        const data = await response.json();

        if (data.success && data.messages.length > 0) {
            const historyDiv = document.getElementById('chatHistory');
            historyDiv.innerHTML = ''; // Clear default greeting

            data.messages.forEach(msg => {
                displayMessage(msg.message, msg.sender === 'bot');
            });

            // Scroll to bottom
            setTimeout(() => {
                historyDiv.scrollTop = historyDiv.scrollHeight;
            }, 100);
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
}

// Display a message in the chat
function displayMessage(text, isBot = false) {
    const historyDiv = document.getElementById('chatHistory');
    const messageDiv = document.createElement('div');

    if (isBot) {
        messageDiv.className = 'chat-message bot-message';
        messageDiv.innerHTML = `<p>${text}</p>`;
    } else {
        messageDiv.className = 'chat-message user-message';
        messageDiv.innerHTML = `<p>${escapeHtml(text)}</p>`;
    }

    historyDiv.appendChild(messageDiv);

    // Keep only last 3 messages visible but store more
    const messages = historyDiv.querySelectorAll('.chat-message');
    if (messages.length > 6) {
        messages[0].remove();
    }

    // Scroll to bottom
    setTimeout(() => {
        historyDiv.scrollTop = historyDiv.scrollHeight;
    }, 100);
}

// Send chat message
async function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message) return;

    // Display user message
    displayMessage(message, false);
    input.value = '';

    // Show loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'chat-message bot-message loading';
    loadingDiv.id = 'loadingMessage';
    loadingDiv.innerHTML = '<p><i class="fas fa-spinner fa-spin"></i> Typing...</p>';
    document.getElementById('chatHistory').appendChild(loadingDiv);

    try {
        // Send message to backend
        const response = await fetch('/api/chatbot/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: chatState.userId,
                userName: chatState.userName,
                userMessage: message
            })
        });

        const data = await response.json();

        // Remove loading indicator
        const loading = document.getElementById('loadingMessage');
        if (loading) loading.remove();

        if (data.success) {
            displayMessage(data.reply, true);
            chatState.messageCount++;

            // Update notification
            updateNotification();

            // Save chat state
            localStorage.setItem('chatbot_messages', chatState.messageCount);
        } else {
            displayMessage('Sorry, I encountered an error. Please try again.', true);
        }
    } catch (error) {
        console.error('Error sending message:', error);
        const loading = document.getElementById('loadingMessage');
        if (loading) loading.remove();
        displayMessage('Connection error. Please try again later.', true);
    }
}

// Handle Enter key in chat input
function handleChatInputKeypress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendChatMessage();
    }
}

// Toggle chatbot visibility
function toggleChatbot() {
    const container = document.getElementById('chatbotContainer');
    const button = document.getElementById('chatbotButton');

    chatState.isOpen = !chatState.isOpen;

    if (chatState.isOpen) {
        container.classList.add('active');
        button.classList.add('hidden');
        document.getElementById('chatInput').focus();
        localStorage.setItem('chatbot_open', 'true');
    } else {
        container.classList.remove('active');
        button.classList.remove('hidden');
        localStorage.setItem('chatbot_open', 'false');
    }
}

// Update notification badge
function updateNotification() {
    const notification = document.getElementById('chatNotification');
    if (notification) {
        notification.textContent = chatState.messageCount > 9 ? '9+' : chatState.messageCount;
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Get extracted user data
async function getChatbotUserData() {
    try {
        const response = await fetch(`/api/chatbot/data/${chatState.userId}`);
        const data = await response.json();
        if (data.success) {
            return data.userData;
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
    }
    return {};
}

// Initialize chatbot when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for auth to complete before initializing chatbot
    setTimeout(() => {
        if (!document.getElementById('chatbotContainer')) {
            console.warn('Chatbot widget not loaded. Make sure chatbot-widget.html is included.');
            return;
        }
        initializeChatbot();
    }, 500);
});

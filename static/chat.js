// chat.js - Dynamic AI Chat Bot

class EnhancedChatBot {
    constructor() {
        this.messages = [];
        this.isTyping = false;
        this.initializeChat();
    }

    initializeChat() {
        this.addMessage("Hello! I'm your virtual librarian. How can I help you find books today?", false);
        this.setupEventListeners();
    }

    setupEventListeners() {
        const chatForm = document.getElementById('chatForm');
        if (chatForm) {
            chatForm.addEventListener('submit', (e) => this.handleUserMessage(e));
        }
    }

    handleUserMessage(e) {
        e.preventDefault();
        const input = document.getElementById('chatInput');
        const msg = input.value.trim();
        if (!msg) return;

        this.addMessage(msg, true);
        input.value = '';
        this.showTyping();

        // Send message to backend for AI/DB response
        fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg })
        })
        .then(res => res.json())
        .then(data => {
            this.hideTyping();
            this.addMessage(data.response, false);
        })
        .catch(err => {
            this.hideTyping();
            console.error(err);
            this.addMessage("Sorry, something went wrong. Please try again.", false);
        });
    }

    addMessage(text, isUser) {
        const message = { text, isUser };
        this.messages.push(message);
        this.updateChatDisplay();
    }

    updateChatDisplay() {
        const container = document.getElementById('chatMessages');
        if (!container) return;
        container.innerHTML = this.messages.map(msg => `
            <div class="message ${msg.isUser ? 'user' : 'bot'}">${msg.text}</div>
        `).join('');
        container.scrollTop = container.scrollHeight;
    }

    showTyping() {
        this.isTyping = true;
        const container = document.getElementById('chatMessages');
        if (container) {
            const typingDiv = document.createElement('div');
            typingDiv.className = 'message bot typing-indicator';
            typingDiv.id = 'typing-indicator';
            typingDiv.innerText = 'Typing...';
            container.appendChild(typingDiv);
            container.scrollTop = container.scrollHeight;
        }
    }

    hideTyping() {
        this.isTyping = false;
        const typingDiv = document.getElementById('typing-indicator');
        if (typingDiv) typingDiv.remove();
    }
}

// Initialize chat bot
let chatBot;
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('chatBot')) {
        chatBot = new EnhancedChatBot();
    }
});

// Toggle chat panel
function toggleChat() {
    const chatElement = document.getElementById('chatBot');
    if (chatElement) {
        chatElement.classList.toggle('hidden');
        if (!chatBot) chatBot = new EnhancedChatBot();
    }
}

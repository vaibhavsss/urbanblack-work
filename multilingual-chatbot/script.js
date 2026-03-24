let selectedLanguage = "en";
let chatbotData = {};
let translations = {};

// Load responses
fetch("data/responses.json")
    .then(res => res.json())
    .then(data => {
        chatbotData = data;
    });

// Load translations
fetch("data/translations.json")
    .then(res => res.json())
    .then(data => {
        translations = data;
    });


// 🎯 Set Language
function setLanguage(lang) {
    selectedLanguage = lang;

    document.getElementById("language-screen").classList.remove("active");
    document.getElementById("chat-screen").classList.add("active");

    addBotMessage(chatbotData[selectedLanguage].welcome);

    loadQuickActions();
}


// 💬 Add User Message
function addUserMessage(text) {
    const chatBox = document.getElementById("chat-box");

    const msg = document.createElement("div");
    msg.classList.add("message", "user-message");
    msg.innerText = text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}


// 🤖 Add Bot Message
function addBotMessage(text) {
    const chatBox = document.getElementById("chat-box");

    const msg = document.createElement("div");
    msg.classList.add("message", "bot-message");
    msg.innerText = text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}


// 🌐 Translate Input → English Intent/Text
function translateToEnglish(text) {
    text = text.toLowerCase().trim();

    if (selectedLanguage === "hi") {
        return translations.hi_to_en[text] || text;
    }

    if (selectedLanguage === "mr") {
        return translations.mr_to_en[text] || text;
    }

    return text;
}


// 🚀 Send Message
async function sendMessage() {
    const inputField = document.getElementById("user-input");
    let userText = inputField.value.trim();

    if (!userText) return;

    addUserMessage(userText);
    inputField.value = "";

    // Step 1: Translate (if needed)
    let translatedText = translateToEnglish(userText);

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text: translatedText })
        });

        const data = await response.json();

        let intent = data.intent;
        let confidence = data.confidence;

        // Handle low confidence
        if (confidence < 0.6 || intent === "unknown_intent") {
            intent = "unknown_intent";
        }

        // Step 2: Get response in selected language
        let botReply =
            chatbotData[selectedLanguage].responses[intent] ||
            chatbotData[selectedLanguage].responses["fallback"];

        addBotMessage(botReply);

    } catch (error) {
        console.error("API Error:", error);

        addBotMessage(
            chatbotData[selectedLanguage].responses["fallback"]
        );
    }
}


// 🎯 Quick Action Buttons (for better UX)
function loadQuickActions() {
    const container = document.getElementById("quick-actions");
    container.innerHTML = "";

    const actions = [
        "track_ride",
        "driver_late",
        "payment_failed",
        "refund_status",
        "safety_issue"
    ];

    actions.forEach(intent => {
        const btn = document.createElement("button");

        const labels = {
            track_ride: "Track Ride",
            driver_late: "Driver Late",
            payment_failed: "Payment Failed",
            refund_status: "Refund Status",
            safety_issue: "Safety Issue"
        };

        btn.innerText = labels[intent];

        btn.onclick = () => {
            handleQuickAction(intent);
        };

        container.appendChild(btn);
    });
}


// ⚡ Handle Quick Button Click
function handleQuickAction(intent) {
    addUserMessage(intent);

    let botReply =
        chatbotData[selectedLanguage].responses[intent] ||
        chatbotData[selectedLanguage].responses["fallback"];

    addBotMessage(botReply);
}
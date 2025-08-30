let chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
let currentChat = [];

// ========== SEND MESSAGE ==========
async function sendMessage() {
  const inputField = document.getElementById("user-input");
  const message = inputField.value.trim();
  if (!message) return;

  appendMessage("user", "🧑", message);
  currentChat.push({ role: "user", content: message });
  inputField.value = "";

  showTyping(true);

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();
    showTyping(false);

    appendMessage("bot", "🤖", data.reply);
    currentChat.push({ role: "bot", content: data.reply });

    saveToHistory();
  } catch (err) {
    showTyping(false);
    appendMessage("bot", "❌", "Error: Unable to connect.");
  }
}

// ========== APPEND MESSAGE ==========
function appendMessage(sender, icon, text) {
  const chatBox = document.getElementById("chat-box");
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.innerHTML = `<span class="icon">${icon}</span> ${text}`;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ========== TYPING INDICATOR ==========
function showTyping(show) {
  document.getElementById("typing-indicator").classList.toggle("hidden", !show);
}

// ========== SAVE HISTORY ==========
function saveToHistory() {
  if (currentChat.length > 0) {
    chatHistory.push([...currentChat]); // clone chat
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
    renderHistory();
  }
}

// ========== RENDER HISTORY ==========
function renderHistory() {
  const historyList = document.getElementById("history-list");
  historyList.innerHTML = "";
  chatHistory.forEach((chat, index) => {
    const title = chat.find(c => c.role === "user")?.content.substring(0, 20) || "Untitled";
    const li = document.createElement("li");
    li.innerText = title;
    li.onclick = () => loadChat(index);
    historyList.appendChild(li);
  });
}

// ========== LOAD OLD CHAT ==========
function loadChat(index) {
  currentChat = chatHistory[index];
  const chatBox = document.getElementById("chat-box");
  chatBox.innerHTML = "";
  currentChat.forEach(msg => appendMessage(msg.role, msg.role === "user" ? "🧑" : "🤖", msg.content));
}

// ========== CLEAR HISTORY ==========
document.getElementById("clear-history").onclick = () => {
  chatHistory = [];
  localStorage.removeItem("chatHistory");
  renderHistory();
  document.getElementById("chat-box").innerHTML = "";
  currentChat = [];
};

// ========== NEW CHAT ==========
document.getElementById("new-chat").onclick = () => {
  if (currentChat.length > 0) saveToHistory();
  currentChat = [];
  document.getElementById("chat-box").innerHTML = "";
};

// ========== DARK / LIGHT MODE ==========
document.getElementById("toggle-theme").onclick = () => {
  document.body.classList.toggle("dark");
  const btn = document.getElementById("toggle-theme");
  btn.innerText = document.body.classList.contains("dark") ? "☀ Light" : "🌙 Dark";
};

// ========== EXPORT CHAT ==========
document.getElementById("export-chat").onclick = () => {
  if (currentChat.length === 0) {
    alert("No chat to export!");
    return;
  }
  const text = currentChat.map(c => `${c.role.toUpperCase()}: ${c.content}`).join("\n");
  const blob = new Blob([text], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "chat.txt";
  link.click();
};

// ========== SETTINGS (Placeholder) ==========
document.getElementById("settings").onclick = () => {
  alert("⚙ Settings panel coming soon!\nIdeas: change theme colors, API key input, font size.");
};

// Render history on load
renderHistory();

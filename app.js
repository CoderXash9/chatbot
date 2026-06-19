const messages = document.querySelector("#messages");
const form = document.querySelector("#chatForm");
const input = document.querySelector("#messageInput");
const sendButton = document.querySelector("#sendButton");
const suggestions = document.querySelector("#suggestions");

const initialMessage = "Hi, I’m Nova. I’m here to help you think, plan, and explore. What’s on your mind today?";
let history = JSON.parse(localStorage.getItem("nova-chat") || "[]");

const save = () => localStorage.setItem("nova-chat", JSON.stringify(history));

function addMessage(text, role, persist = true) {
  const article = document.createElement("article");
  article.className = `message ${role}`;
  article.innerHTML = `<div class="avatar">${role === "user" ? "YOU" : "N"}</div><div class="bubble"></div>`;
  article.querySelector(".bubble").textContent = text;
  messages.append(article);
  messages.scrollTop = messages.scrollHeight;
  if (persist) { history.push({ text, role }); save(); }
}

function showTyping() {
  const article = document.createElement("article");
  article.className = "message bot typing";
  article.innerHTML = '<div class="avatar">N</div><div class="bubble"><i></i><i></i><i></i></div>';
  messages.append(article);
  messages.scrollTop = messages.scrollHeight;
  return article;
}

function getReply(raw) {
  const text = raw.toLowerCase().trim();
  if (/^(hi|hello|hey|yo)\b/.test(text)) return "Hey there! It’s lovely to meet you. How can I help?";
  if (text.includes("your name") || text.includes("who are you")) return "I’m Nova — a small, friendly chatbot living right here in your browser.";
  if (text.includes("productivity") || text.includes("focus")) return "Try the 10-minute doorway: choose one tiny task, set a timer for 10 minutes, and give yourself permission to stop when it rings. Starting is usually the heaviest part.";
  if (text.includes("brainstorm") || text.includes("project idea")) return "Let’s make it interesting. Pick two things you care about, then combine them for one specific person. For example: local food + maps → a walking guide to hidden neighborhood cafés. What themes do you want to mix?";
  if (text.includes("interesting") || text.includes("surprise")) return "Octopuses have three hearts, blue blood, and neurons in their arms — each arm can do a surprising amount of thinking on its own. Nature got delightfully weird with that one.";
  if (text.includes("sad") || text.includes("stressed") || text.includes("anxious")) return "That sounds heavy. You don’t have to solve everything at once. What’s the smallest piece of it we could put into words together?";
  if (text.includes("thank")) return "You’re very welcome. I’m glad I could help.";
  if (text.includes("bye")) return "See you soon. I’ll keep the conversation here for when you come back.";
  if (text.endsWith("?")) return "That’s a thoughtful question. I’m a lightweight demo rather than a full AI model, but I can still help you break it down. What part feels most important?";
  return `I hear you. “${raw.slice(0, 110)}${raw.length > 110 ? "…" : ""}” sounds worth exploring. Tell me a little more about what you’d like to do with it.`;
}

async function sendMessage(text) {
  const clean = text.trim();
  if (!clean || sendButton.disabled) return;
  addMessage(clean, "user");
  input.value = "";
  input.style.height = "auto";
  sendButton.disabled = true;
  suggestions.hidden = true;
  const typing = showTyping();
  await new Promise(resolve => setTimeout(resolve, 550 + Math.random() * 500));
  typing.remove();
  addMessage(getReply(clean), "bot");
  sendButton.disabled = false;
  input.focus();
}

function resetChat() {
  history = [];
  save();
  messages.innerHTML = "";
  suggestions.hidden = false;
  addMessage(initialMessage, "bot");
  input.focus();
}

form.addEventListener("submit", event => { event.preventDefault(); sendMessage(input.value); });
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 130)}px`;
});
suggestions.addEventListener("click", event => {
  const button = event.target.closest("button[data-prompt]");
  if (button) sendMessage(button.dataset.prompt);
});
document.querySelector("#clearButton").addEventListener("click", resetChat);
document.querySelector("#newChatButton").addEventListener("click", resetChat);

if (history.length) {
  history.forEach(message => addMessage(message.text, message.role, false));
  suggestions.hidden = true;
} else {
  addMessage(initialMessage, "bot");
}

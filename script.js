// script.js — AI Email Writer with Reply Mode + Dark Mode
// ⚠️ API key in frontend is public. Use for testing only.

const DEEPSEEK_API_KEY = "sk-aaf07f3908df48d5ac1bb33c1687dd5e"; // replace with your real key
const API_URL = "https://api.deepseek.com/chat/completions";

const form = document.getElementById("emailForm");
const outputEl = document.getElementById("output");
const resultCard = document.getElementById("resultCard");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");
const regenerateBtn = document.getElementById("regenerateBtn");
const darkToggle = document.getElementById("darkToggle");

let lastPrompt = null;

// --- Dark Mode ---
function applyTheme(theme) {
  if (theme === "dark") document.body.classList.add("dark");
  else document.body.classList.remove("dark");
  localStorage.setItem("theme", theme);
}
applyTheme(localStorage.getItem("theme") || "light");
darkToggle.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
});

// --- Prompt Builder ---
function buildPrompt(values) {
  if (values.replyEmail) {
    return `You are a professional email writer. Write a ${values.length} reply in a ${values.tone} tone.
Reply to this email: """${values.replyEmail}"""
Include: ${values.details || "standard polite response"}.
Ensure the reply is clear, respectful, and professional.`;
  } else {
    return `You are a professional email writer. Write a ${values.length} email in a ${values.tone} tone.
Purpose: ${values.purpose}.
Audience: ${values.audience || "general"}.
Details: ${values.details || "none"}.
Include a subject line and a professional sign-off.`;
  }
}

function setLoading(state) {
  generateBtn.disabled = state;
  generateBtn.textContent = state ? "Generating…" : "Generate Email";
}

// --- Form Submit ---
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const values = {
    tone: form.tone.value,
    purpose: form.purpose.value.trim(),
    audience: form.audience.value.trim(),
    details: form.details.value.trim(),
    replyEmail: form.replyEmail.value.trim(),
    length: form.length.value
  };

  if (!values.purpose && !values.replyEmail) {
    alert("Please fill either Purpose or Reply Email.");
    return;
  }

  const prompt = buildPrompt(values);
  lastPrompt = prompt;

  try {
    setLoading(true);
    resultCard.hidden = false;
    outputEl.textContent = "";

    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "No content generated.";
    outputEl.textContent = text;
  } catch (err) {
    outputEl.textContent = `Error: ${err.message}`;
  } finally {
    setLoading(false);
  }
});

// --- Utilities ---
copyBtn.addEventListener("click", async () => {
  if (!outputEl.textContent) return;
  await navigator.clipboard.writeText(outputEl.textContent);
  copyBtn.textContent = "Copied ✓";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});

downloadBtn.addEventListener("click", () => {
  if (!outputEl.textContent) return;
  const blob = new Blob([outputEl.textContent], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "generated-email.txt";
  a.click();
  URL.revokeObjectURL(url);
});

clearBtn.addEventListener("click", () => {
  form.reset();
  outputEl.textContent = "";
  resultCard.hidden = true;
});

regenerateBtn.addEventListener("click", () => {
  if (!lastPrompt) return alert("No previous prompt to regenerate.");
  form.dispatchEvent(new Event("submit"));
});

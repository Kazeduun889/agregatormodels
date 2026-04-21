// Initialize Telegram Web App
const tg = window.Telegram.WebApp;

// Expand to full height
tg.expand();

// Set background color
tg.BackgroundColor = "#1a2a63";

// Elements
const promptInput = document.getElementById('prompt');
const submitBtn = document.getElementById('submit');
const outputDiv = document.getElementById('output');
const yesBtn = document.getElementById('yes');
const noBtn = document.getElementById('no');
const pollSection = document.querySelector('.poll');

// API configuration for Cogito-AI only
const API_CONFIG = {
  url: "https://g6ep1utdrfg2.shares.zrok.io/v1",
  apiKey: "sk-guest-key-777"
};

// Handle submit button click
submitBtn.addEventListener('click', async () => {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    showError('Пожалуйста, введите вопрос или промпт');
    return;
  }
  
  // Show loading state
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="loading"></span> Обработка...';
  outputDiv.innerHTML = '<span class="loading"></span> Генерация ответа от Cogito-AI...';
  
  try {
    const response = await queryCogitoAI(prompt);
    outputDiv.innerHTML = response || 'Получен пустой ответ от модели';
  } catch (error) {
    console.error('Error:', error);
    showError(`Ошибка: ${error.message}`);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Отправить';
  }
});

// Handle poll buttons
yesBtn.addEventListener('click', () => {
  tg.showAlert('Прекрасно! Напишите ваш вопрос в чат с ботом, и я постараюсь помочь вам.');
});

noBtn.addEventListener('click', () => {
  tg.showAlert('Хорошо! Если передумаете, я здесь.');
});

// Function to query Cogito-AI model
async function queryCogitoAI(prompt) {
  const response = await fetch(`${API_CONFIG.url}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_CONFIG.apiKey}`
    },
    body: JSON.stringify({
      model: "cogito-ai",
      messages: [
        { role: "user", content: prompt }
      ],
      max_tokens: 1000,
      temperature: 0.7
    })
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
  }
  
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Нет ответа от модели';
}

// Show error message
function showError(message) {
  outputDiv.innerHTML = `<div class="error">${message}</div>`;
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Telegram Web App
  if (window.Telegram && window.Telegram.WebApp) {
    tg.ready();
    tg.expand();
  }
  
  // Set initial focus
  promptInput.focus();
  
  // Add enter key support for textarea
  promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitBtn.click();
    }
  });
});
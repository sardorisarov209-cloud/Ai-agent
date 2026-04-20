const chatForm = document.getElementById('chatForm');
const messages = document.getElementById('messages');
const promptInput = document.getElementById('prompt');
const imageInput = document.getElementById('imageInput');
const fileName = document.getElementById('fileName');
const sendBtn = document.getElementById('sendBtn');
const apiKeyInput = document.getElementById('apiKey');
const modelSelect = document.getElementById('model');

const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

let selectedImageBase64 = '';
let selectedImageType = '';

const addMessage = (role, content) => {
  const message = document.getElementById('messageTemplate').content.cloneNode(true);
  message.querySelector('.role').textContent = role;
  message.querySelector('.content').textContent = content;
  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
};

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

imageInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) {
    selectedImageBase64 = '';
    selectedImageType = '';
    fileName.textContent = 'Rasm tanlanmagan';
    return;
  }

  selectedImageBase64 = await toBase64(file);
  selectedImageType = file.type || 'image/jpeg';
  fileName.textContent = `Tanlandi: ${file.name}`;
});

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const apiKey = apiKeyInput.value.trim();
  const prompt = promptInput.value.trim();
  const model = modelSelect.value;

  if (!apiKey) {
    addMessage('⚠️ Tizim', 'Iltimos, Gemini API key kiriting.');
    return;
  }

  addMessage('👤 Siz', prompt);
  if (selectedImageBase64) {
    addMessage('🖼️ Tizim', 'Rasm yuborildi, tahlil qilinmoqda...');
  }

  sendBtn.disabled = true;
  sendBtn.textContent = 'Kutilmoqda...';

  try {
    const parts = [{ text: prompt }];

    if (selectedImageBase64) {
      parts.push({
        inline_data: {
          mime_type: selectedImageType,
          data: selectedImageBase64
        }
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const errorText = data.error?.message || 'Nomaʼlum xato yuz berdi';
      throw new Error(errorText);
    }

    const answer =
      data.candidates?.[0]?.content?.parts?.map((part) => part.text).join('\n') ||
      'Javob topilmadi.';

    addMessage('🤖 Vazifa AI', answer);
  } catch (error) {
    addMessage('❌ Xatolik', error.message);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Yuborish';
    promptInput.value = '';
  }
});

window.addEventListener('mousemove', (e) => {
  const { clientX, clientY } = e;
  cursorDot.style.transform = `translate(${clientX}px, ${clientY}px)`;
  cursorRing.style.transform = `translate(${clientX}px, ${clientY}px)`;
});

for (const selector of ['button', 'input', 'textarea', 'select', 'label']) {
  document.querySelectorAll(selector).forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
  });
}

addMessage('🤖 Vazifa AI', 'Salom! Savolingizni yozing yoki rasm yuboring, men tahlil qilib javob beraman.');

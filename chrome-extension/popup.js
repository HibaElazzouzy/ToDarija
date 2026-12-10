
// UI elements
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const translateBtn = document.getElementById('translate-btn');
const clearInputBtn = document.getElementById('clear-input');
const copyBtn = document.getElementById('copy-btn');
const clearAllBtn = document.getElementById('clear-all');
const loadingDiv = document.getElementById('loading');
const inputCharCount = document.getElementById('input-char-count');
const outputCharCount = document.getElementById('output-char-count');
const statusIndicator = document.getElementById('status-indicator');

let isTranslating = false;
let translationFailed = false;
let copyTimeout;

// Update character counters
function updateCharCounts() {
    const inputLength = inputText.value.length;
    const outputLength = outputText.value.length;

    inputCharCount.textContent =
        `${inputLength} character${inputLength !== 1 ? 's' : ''}`;

    outputCharCount.textContent =
        `${outputLength} character${outputLength !== 1 ? 's' : ''}`;

    translateBtn.disabled = !inputText.value.trim() || isTranslating;
    clearInputBtn.disabled = inputLength === 0 || isTranslating;
    copyBtn.disabled = outputLength === 0 || translationFailed || isTranslating;
    clearAllBtn.disabled = isTranslating;

    updateStatus();
}

// Update translation status
function updateStatus() {
    let message;

    if (isTranslating) {
        message = 'Translating...';
    } else if (translationFailed) {
        message = 'Translation failed';
    } else if (!inputText.value.trim()) {
        message = 'Enter text to begin';
    } else if (!outputText.value) {
        message = 'Ready to translate';
    } else {
        message = 'Translation complete';
    }

    statusIndicator.innerHTML =
        `<i class="fas fa-circle"></i> ${message}`;
}

// Show loading indicator
function showLoading() {
    isTranslating = true;
    translationFailed = false;

    loadingDiv.style.display = 'flex';
    translateBtn.innerHTML =
        '<i class="fas fa-spinner fa-spin"></i> Translating...';

    updateCharCounts();
}

// Hide loading indicator
function hideLoading() {
    isTranslating = false;

    loadingDiv.style.display = 'none';
    translateBtn.innerHTML =
        '<i class="fas fa-language"></i> Translate to Darija';

    updateCharCounts();
}

// Send text to the Java REST API
async function translateWithBackend(text) {
    const API_URL = "http://localhost:8080/translator/ask";

    const body = new URLSearchParams();
    body.append("text", text);

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: body.toString()
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status} - ${errText}`);
    }

    const data = await response.json();

    if (typeof data.translation !== 'string' || !data.translation.trim()) {
        throw new Error('Empty translation');
    }

    return data.translation;
}

// Translate the input text
translateBtn.addEventListener('click', async () => {
    const text = inputText.value.trim();

    if (!text || isTranslating) return;

    resetCopyButton();
    outputText.value = '';

    showLoading();

    try {
        const translation = await translateWithBackend(text);

        outputText.value = translation;
        translationFailed = false;

    } catch (error) {
        console.error('Translation error:', error);

        translationFailed = true;
        outputText.value =
            'Could not translate text. Please try again.';

    } finally {
        autoResize(outputText);
        hideLoading();
    }
});

// Clear the input field
clearInputBtn.addEventListener('click', () => {
    if (isTranslating) return;

    inputText.value = '';
    translationFailed = false;

    autoResize(inputText);
    updateCharCounts();

    inputText.focus();
});

// Reset the copy button
function resetCopyButton() {
    clearTimeout(copyTimeout);

    copyBtn.innerHTML = '<i class="far fa-copy"></i> Copy';
    copyBtn.classList.remove('copied');
}

// Copy the translation
copyBtn.addEventListener('click', async () => {
    if (!outputText.value || translationFailed || isTranslating) return;

    clearTimeout(copyTimeout);

    try {
        await navigator.clipboard.writeText(outputText.value);

        copyBtn.innerHTML =
            '<i class="fas fa-check"></i> Copied';

        copyBtn.classList.add('copied');

    } catch (error) {
        console.error('Failed to copy:', error);

        copyBtn.innerHTML =
            '<i class="fas fa-xmark"></i> Failed';

        copyBtn.classList.remove('copied');
    }

    copyTimeout = setTimeout(resetCopyButton, 1500);
});

// Reset both text fields
clearAllBtn.addEventListener('click', () => {
    if (isTranslating) return;

    inputText.value = '';
    outputText.value = '';

    translationFailed = false;

    resetCopyButton();

    autoResize(inputText);
    autoResize(outputText);

    updateCharCounts();

    inputText.focus();
});

// Update input while typing
inputText.addEventListener('input', () => {
    outputText.value = '';
    translationFailed = false;

    resetCopyButton();

    autoResize(inputText);
    autoResize(outputText);

    updateCharCounts();
});

// Ctrl + Enter shortcut
inputText.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();

        if (!translateBtn.disabled && !isTranslating) {
            translateBtn.click();
        }
    }
});

// Adjust textarea height
function autoResize(textarea) {
    textarea.style.height = 'auto';

    textarea.style.height =
        Math.min(Math.max(textarea.scrollHeight, 85), 180) + 'px';
}

// Get selected text from the current page
async function getSelectedText() {
    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab?.id || !tab.url) return;

        // Ignore protected browser pages
        if (!/^https?:\/\//.test(tab.url)) return;

        const [result] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => window.getSelection()?.toString()
        });

        const selectedText = result?.result?.trim();

        if (selectedText) {
            inputText.value = selectedText;

            autoResize(inputText);
            updateCharCounts();
        }

    } catch (error) {
        console.warn('Unable to read selected text:', error);
    }
}
// Initialize the popup

document.addEventListener('DOMContentLoaded', async () => {
    await getSelectedText();

    updateCharCounts();

    autoResize(inputText);
    autoResize(outputText);

    inputText.focus();
});
// Open the side panel
const openPanelBtn = document.getElementById('open-panel');

openPanelBtn.addEventListener('click', async () => {
    try {
        const currentWindow = await chrome.windows.getCurrent();

        await chrome.sidePanel.open({
            windowId: currentWindow.id
        });

        window.close();

    } catch (error) {
        console.error('Unable to open side panel:', error);
    }
});

// Detect the side panel mode
async function detectPanelMode() {
    const contexts = await chrome.runtime.getContexts({
        contextTypes: ['SIDE_PANEL']
    });

    const isPanel = contexts.some(
        context => context.documentUrl === window.location.href
    );

    if (isPanel) {
        document.body.classList.add('side-panel');
    }
}

detectPanelMode().catch(console.error);

// Receive selected text from the web page
chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.type !== 'SELECTED_TEXT') return;
    if (!message.text || !sender.tab?.active) return;
    if (isTranslating) return;

    inputText.value = message.text;
    outputText.value = '';

    translationFailed = false;

    resetCopyButton();

    autoResize(inputText);
    autoResize(outputText);

    updateCharCounts();
});


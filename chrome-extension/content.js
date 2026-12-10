let lastSelectedText = '';
let selectionTimeout;

// Detect text selection
document.addEventListener('selectionchange', () => {
    clearTimeout(selectionTimeout);

    selectionTimeout = setTimeout(() => {
        const selectedText = window.getSelection()?.toString().trim();

        if (!selectedText) {
            lastSelectedText = '';
            return;
        }

        if (selectedText === lastSelectedText) return;

        lastSelectedText = selectedText;

        chrome.runtime.sendMessage({
            type: 'SELECTED_TEXT',
            text: selectedText
        }).catch(error => {
            console.error('Selection error:', error);
        });

    }, 300);
});
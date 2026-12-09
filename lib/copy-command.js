'use strict';

function attachCopyCommand(document, getWebview, isVisible) {
  const onCopy = event => {
    const webview = getWebview();
    if (!isVisible() || !webview || document.activeElement !== webview) return;

    // Mailspring's body handler copies from the host document, not the guest.
    // Capture the command before it reaches that handler.
    event.preventDefault();
    event.stopImmediatePropagation();
    webview.copy();
  };

  document.addEventListener('core:copy', onCopy, true);
  return () => document.removeEventListener('core:copy', onCopy, true);
}

module.exports = { attachCopyCommand };

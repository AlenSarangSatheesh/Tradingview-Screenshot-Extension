let defaultAction = "clipboard"; // default action

function getSymbolFromUrl(url) {
  try {
    const u = new URL(url);
    const symbolParam = u.searchParams.get("symbol");
    console.log('Symbol param from URL:', symbolParam);
    if (symbolParam) {
      const decoded = decodeURIComponent(symbolParam);
      console.log('Decoded:', decoded);
      const result = decoded.includes(":") ? decoded.split(":")[1] : decoded;
      console.log('Final result from URL:', result);
      return result;
    }
  } catch (e) {
    console.error('Error parsing URL:', e);
  }
  return "screenshot";
}

function addSymbolToImage(dataUrl, symbol) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      // Draw original screenshot
      ctx.drawImage(img, 0, 0);
      
      // Add semi-transparent background for text
      const padding = 20;
      const fontSize = Math.min(32, img.width / 20);
      ctx.font = `bold ${fontSize}px Arial`;
      const textMetrics = ctx.measureText(symbol);
      const textWidth = textMetrics.width;
      const textHeight = fontSize;
      
      // Position at top-left
      const x = 20;
      const y = 20;
      
      // Draw background rectangle
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(x - 10, y - textHeight, textWidth + padding, textHeight + padding);
      
      // Draw symbol text
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(symbol, x, y);
      
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
}

function copyToClipboard(tabId, dataUrl, symbol) {
  console.log('copyToClipboard called with symbol:', symbol);
  chrome.scripting.executeScript({
    target: { tabId },
    func: async (img, symbolText) => {
      console.log('Inside clipboard script, symbol:', symbolText);
      const data = await fetch(img);
      const blob = await data.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
          'text/plain': new Blob([symbolText], { type: 'text/plain' })
        })
      ]);
      console.log('Clipboard write complete');
    },
    args: [dataUrl, symbol]
  });
}

// ... (rest of your code)

function handleScreenshot(action) {
  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    if (!tabs.length) return;
    const tab = tabs[0];

    if (!/tradingview\.com/.test(tab.url)) return;

    const symbolFromPage = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const title = document.title;
        if (title) {
          const match = title.match(/^([A-Z0-9]+)/);
          if (match && match[1] !== 'TradingView') {
            return match[1];
          }
        }
        
        const selectors = [
          'div[class*="chart-gui-wrapper"] button[class*="button"]',
          '[data-name="legend-source-title"]'
        ];
        
        for (const selector of selectors) {
          const element = document.querySelector(selector);
          if (element) {
            let text = element.textContent.trim();
            const parts = text.split(/[\s·•,]/);
            if (parts[0]) {
              const cleaned = parts[0].replace(/^[A-Z]+:/, '');
              if (cleaned && cleaned.length > 0) {
                return cleaned;
              }
            }
          }
        }
        return null;
      }
    });

    let symbol = symbolFromPage[0]?.result;
    if (!symbol) {
      symbol = getSymbolFromUrl(tab.url);
    }

    // MAXIMUM QUALITY SETTINGS HERE
    chrome.tabs.captureVisibleTab(null, { 
      format: "png",
      quality: 100  // Forces maximum quality (effective for JPEG, explicit for PNG)
    }, async (dataUrl) => {
      if (!dataUrl) return;

      if (action === "download" || action === "both") {
        const filename = `TradingView/${symbol}.png`;
        chrome.downloads.download({
          url: dataUrl,
          filename: filename,
          conflictAction: "overwrite"
        });
      }

      if (action === "clipboard" || action === "both") {
        copyToClipboard(tab.id, dataUrl, symbol);
      }
    });
  });
}

// ... (rest of your code)

// Listen for messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action) {
    defaultAction = msg.action; // update default action
    sendResponse({ success: true });
  }
  if (msg.getAction) {
    sendResponse({ action: defaultAction }); // return current action
  }
});

// Keyboard shortcut triggers screenshot using default action
chrome.commands.onCommand.addListener((command) => {
  if (command === "take-screenshot") {
    handleScreenshot(defaultAction);
  }
});
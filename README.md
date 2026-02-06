# TradingView Screenshot Extension

A Chrome extension designed to streamline the process of capturing and saving charts from [TradingView](https://www.tradingview.com/).

## Features

- **One-Click Screenshot**: Capture the current TradingView chart with a simple keyboard shortcut (`Ctrl+Shift+S`) or via the popup menu.
- **Flexible Saving Options**:
  - **Clipboard Only**: Copies the screenshot directly to your clipboard for easy pasting.
  - **Download Only**: Saves the screenshot as a high-quality PNG file to your downloads folder (organized in a `TradingView/` subfolder).
  - **Both**: Performs both actions simultaneously.
- **Symbol Detection**: Automatically detects the stock/crypto symbol (e.g., BTCUSD, AAPL) from the page title or URL and uses it for the filename.
- **High Quality**: Captures screenshots in maximum quality (PNG).

## Installation

Since this extension is not yet in the Chrome Web Store, you need to load it manually:

1.  **Clone or Download** this repository to your local machine.
2.  Open Google Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** (toggle switch in the top right corner).
4.  Click **Load unpacked** (top left).
5.  Select the directory where you saved this project (the folder containing `manifest.json`).

## Usage

1.  Navigate to a [TradingView](https://www.tradingview.com/) chart.
2.  **Popup**: Click the extension icon in the toolbar to select your preferred default action:
    - *Clipboard Only*
    - *Download Only*
    - *Clipboard & Download*
3.  **Shortcut**: Press `Ctrl+Shift+S` (default) to trigger the screenshot using the selected action.

## Permissions

- `activeTab`: To capture the visible tab.
- `scripting`: To inject scripts for clipboard operations.
- `downloads`: To save the screenshot files.
- `offscreen`: For background processing if needed.

## License

This project is open source. Feel free to modify and improve it!

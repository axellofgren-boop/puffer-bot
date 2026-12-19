# puffer-bot

A browser page that reads the question from a shared screen and lists answers, rarest first, for Krillion's Puffer Party. Built for a bot contest among friends in a private room.

## Use

1. Open the page (GitHub Pages, or open `index.html` in Chrome).
2. Paste an Anthropic API key. It is kept only in your browser's local storage and sent only to api.anthropic.com.
3. Click **Share screen** and pick the Krillion tab.
4. Drag a box around the question on the preview. When the question changes, the page sends that box to Claude and streams answers.
5. Tap an answer to copy it and cross it off. Type answers others used into the box at the bottom to cross them off.

Keep it to private rooms where everyone knows bots are playing.

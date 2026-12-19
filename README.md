# Puffer bot

Reads the question in Krillion's Puffer Party from your shared screen and lists answers, rarest first. Built for a bot contest among friends: use it only in your private room, where everyone knows bots are playing.

It costs nothing and installs nothing on your computer. It works like the Discord bot's `/eyes`: a small server runs in GitHub Codespaces (a free cloud computer), you open its page and share your screen, and Groq's free image model reads the question.

## One-time setup (about 5 minutes)

### 1. Get a free Groq key
1. Go to [console.groq.com](https://console.groq.com) and sign up. No card is needed.
2. Open **API Keys**, click **Create API Key**, and copy it. It starts with `gsk_`. Keep it private.

(If you already made one for the Discord bot, you can reuse it.)

### 2. Save the key in GitHub (so you never type it again)
1. Go to GitHub **Settings > Codespaces** ([direct link](https://github.com/settings/codespaces)).
2. Under **Secrets**, click **New secret**.
3. Name: `GROQ_API_KEY`. Value: your key.
4. Under **Repository access**, pick `puffer-bot`, then click **Add secret**.

(Or skip this and paste the key after `GROQ_API_KEY=` in the `.env` file inside the Codespace.)

### 3. Create the Codespace
1. On this repo's page, click the green **Code** button, then the **Codespaces** tab, then **Create codespace on main**.
2. Wait a minute while it starts. A code editor opens in your browser.

## On game night

1. Open your Codespace (**Code > Codespaces**, click its name).
2. In the terminal at the bottom, type `npm start` and press Enter.
3. It prints a link. **Ctrl+click** it (Cmd+click on Mac) to open it. Use Chrome or Edge.
4. In another window, open Puffer Party and join your friends' private room. Put the two windows side by side.
5. On the bot page, click **Share screen**, pick the **Krillion** tab, click **Share**.
6. When a question shows, **drag a box around just the question** in the preview. Keep the timer and chat out of the box.
7. Done. Each time the question changes, the bot reads it and lists answers: **5** = very rare, **1** = common.
   - Click an answer to copy it, then paste it in the game (Ctrl+V).
   - When a friend uses an answer, type it in the bottom box and press Enter to cross it off.
   - If it missed a question, click **Read now**.

When you're finished: press **Ctrl+C** in the terminal, then stop the Codespace (**Codespaces** menu at the bottom-left > **Stop current codespace**) so it doesn't use your free hours.

## Settings (in `.env`)

| Setting | Default | What it does |
| --- | --- | --- |
| `GROQ_API_KEY` | empty | Your free Groq key (not needed if saved as a Codespaces secret) |
| `GROQ_VISION_MODEL` | `qwen/qwen3.8-27b` | Groq image model that reads the question |
| `ANSWERS` | `30` | How many answers per question |

## Troubleshooting

| What you see | What to do |
| --- | --- |
| "No GROQ_API_KEY yet" in the terminal | Do setup step 2, then create a new Codespace, or paste the key in `.env` and run `npm start` again |
| "Groq error 401" | The key is wrong. Copy it again from console.groq.com |
| "Groq free limit reached" | Wait the seconds it says. Free limits reset every minute and every day |
| "Groq error 404" or "model not found" | Groq renamed the model. Pick an image model from [console.groq.com/docs/models](https://console.groq.com/docs/models) and set `GROQ_VISION_MODEL` |
| "Can't reach the bot" | `npm start` stopped. Run it again in the terminal |
| The link shows a blank or 404 page | Use the newest link the terminal printed; it changes every time you run `npm start` |
| Answers keep resetting | Your box includes something that moves. Drag a tighter box around the question |
| "No question visible" | The box missed the question. Drag a new one |

## Privacy

Only the box you drew is sent, as a picture, to Groq each time the question changes. Nothing is saved. The link contains a secret, and the Codespace port is private to your GitHub account by default.

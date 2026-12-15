# Interactive Sister Birthday Wish Card

A multi-stage interactive birthday wish web app blending three styles into one hybrid experience:
1. **Floral Envelope & Starry-Night Dark Room** (storybook pastels, wax seal, sleeping teddy bear, lights-on reveal)
2. **Passcode Unlock, Party Room, Cake Cutting & Polaroid Scrapbook** (4-digit PIN keypad, candle blowing, swipe-to-cut 3-tier cake, tilted Polaroids, emoji reaction finale)
3. **Editorial Bow-and-Arrow Entry & Blooming Heart Tree** (pull-and-release bow hitting a glowing heart target, bold crimson hero reveal, animated falling-heart tree paired with a heartfelt letter)

## Quick Customization (No Coding Needed)

1. Open **`config.js`** in any text editor (or directly on GitHub).
2. Update:
   - `sisterName` and `senderName`
   - `passcode` (4 digits, e.g., her birthday `DDMM`) and `passcodeHint`
   - `letterParagraphs` with your personal birthday message
   - `memories` captions and notes
3. **(Optional) Add real photos:** Drop up to 4 images into the `photos/` folder (e.g., `photo1.jpg`) and set `image: "photos/photo1.jpg"` inside `config.js`.
4. **(Optional) Add custom music:** Place an `.mp3` file in the root folder and set `customAudioFile: "your-song.mp3"` in `config.js`. Otherwise, a gentle built-in Web Audio music-box melody plays when toggled on.

## Deploy to Vercel via GitHub

1. **Unzip** this folder on your computer.
2. Create a new repository on [GitHub](https://github.com/new) (e.g., `happy-birthday-sister`).
3. Upload all files from inside `birthday-wish-card/` (so `index.html` is at the top level of the repo) and click **Commit changes**.
4. Go to [Vercel](https://vercel.com), sign in with GitHub, click **Add New... → Project**, and **Import** your new repository.
5. Leave all build settings as default (**Framework Preset: Other**) and click **Deploy**.
6. Share the live `https://your-project.vercel.app` link with the birthday girl!

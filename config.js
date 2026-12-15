/**
 * ============================================================
 *  EASY CUSTOMIZATION FILE — Edit the details below!
 *  Save this file (or edit it directly on GitHub) and Vercel
 *  will automatically update your live birthday card.
 * ============================================================
 */

window.BIRTHDAY_CONFIG = {
  // 1. Names
  sisterName: "Sikum",          // Change to her sister's name
  senderName: "Your Sister",    // Change to your friend's name

  // 2. Passcode Lock (4 digits)
  passcode: "1999",
  passcodeHint: "Hint: A very special year ✨",

  // 3. Envelope & Balloon Pop Stage Text
  envelopeEyebrow: "a little something",
  envelopeTo: "There's something for you",
  envelopeSubtitle: "A tiny birthday surprise, made just for you.",
  birthdayBadge: "🎂 Today is all yours",
  balloonSubtitle: "pop all three birthday balloons for a little surprise",
  balloonWishes: [
    "Endless Laughter ✨",
    "Big Bold Dreams 🌟",
    "Pure Happiness 💛"
  ],

  // 4. Hero & Cake Text
  heroEyebrow: "make a wish...",
  heroTitle: "Happy Birthday",
  heroSubtitle: "wishing you the brightest year ahead",
  wishMessage: "Your wish is on its way ✨ May every single dream come true this year.",

  // 5. Polaroid Memories (up to 4 photos)
  // To use real photos: put image files inside the "photos/" folder
  // (e.g., photos/photo1.jpg) and set image: "photos/photo1.jpg".
  // Leave image: "" to display the built-in illustrated keepsake art.
  memoriesTitle: "Some moments are worth keeping forever",
  memories: [
    {
      image: "photos/WhatsApp Image 2026-12-15 at 11.17.33 AM.jpeg",
      caption: "That radiant smile & favorite jhumkas",
      date: "Effortless Grace",
      theme: "rose",
      note: "Clear glasses, tiny silver jhumkas, and that warm embroidered kurta — you bring calm, sunshine, and grace into every room you walk into."
    },
    {
      image: "photos/WhatsApp Image 2026-12-15 at 11.17.48 AM.jpeg",
      caption: "Sunny afternoon by the ivy doorway",
      date: "May 7, 2023",
      theme: "lavender",
      note: "Standing under trailing green vines at that cozy stone café — easy smiles, favorite sneakers, and the kind of day that turns into a forever memory."
    },
    {
      image: "photos/WhatsApp Image 2026-12-15 at 11.17.59 AM.jpeg",
      caption: "Cozy corners & quiet smiles",
      date: "Soft Everyday Magic",
      theme: "gold",
      note: "Pastel pink, doodle-covered walls, and your gentle, thoughtful smile — even the simplest quiet moments feel extra special with you."
    },
    {
      image: "photos/WhatsApp Image 2026-12-15 at 11.18.18 AM.jpeg",
      caption: "Wide-open joy by the emerald river",
      date: "Lakeside Adventure",
      theme: "berry",
      note: "Clear turquoise water, lush green hills, colorful boats, and your arms open to the breeze — here's to chasing endless blue-sky adventures ahead!"
    }
  ],

  // 6. Heartfelt Birthday Letter
  letterTitle: "Happy Birthday, Sikum",
  letterParagraphs: [
    "Having you as my sister is one of the greatest gifts life has ever given me. You bring so much warmth, laughter, and quiet strength into every room you walk into.",
    "Thank you for all the shared jokes, the honest advice, the borrowed clothes, and the unconditional love. No matter how much time passes or how far life takes us, you will always be my safe place and my favorite person.",
    "Wishing you a year overflowing with peace, bold dreams, soft mornings, and every bit of happiness your heart can hold."
  ],
  letterSignoff: "With all my love,",

  // 7. Finale Screen
  finaleHeadline: "You're stuck with me as your sister forever ✨",
  finaleSubtext: "Tap an emoji below to send a birthday vibe back!",

  // 8. Birthday Song & Sound Effects
  // Plays YouTube song "Aaja Timro Janmadin" (ID: 46TF7qYD5v0) when clicking
  // "Open your surprise" or the heart wax seal.
  youtubeVideoId: "46TF7qYD5v0",
  youtubeStartSeconds: 10, // Start timestamp in seconds (10 = 0:10)

  // Optional local audio overrides (leave "" to use YouTube song & built-in pop sound):
  customAudioFile: "",
  balloonPopSoundFile: ""
};

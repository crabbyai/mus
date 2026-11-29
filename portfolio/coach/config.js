/* ============================================================
   Adeel's settings: edit these and the site updates.
   ============================================================ */
window.COACH = {
  whatsapp: "16134083945",            // +1 613 408 3945 (WhatsApp @PakistaniMangoes)
  whatsappName: "@PakistaniMangoes",
  tiktok: "https://www.tiktok.com/@humiliator",
  snapchat: "https://www.snapchat.com/add/androgenic",
  email: "adeel.rahman@uwaterloo.ca",
  paypal: "https://paypal.me/adeelrahman",   // receipts go to WhatsApp

  // Paste your Skool group link here once it exists, e.g. "https://www.skool.com/your-group".
  // Course and forum buttons then go to Skool; until then they open WhatsApp.
  skool: "",

  // Optional real-time chat on the site (Tawk.to, free): sign up at tawk.to, then paste the two IDs
  // from your widget link https://embed.tawk.to/PROPERTY_ID/WIDGET_ID. Leave blank to use the WhatsApp chat.
  tawk: { propertyId: "", widgetId: "" },

  // Live posting on the forum page (GitHub Discussions via giscus).
  // Fill these four from https://giscus.app after enabling Discussions; leave blank to keep it off.
  giscus: { repo: "crabbyai/mus", repoId: "", category: "Forum", categoryId: "" },

  // Live viewer count ("12 people viewing now · 🇵🇰 Pakistan 5 · 🇨🇦 Canada 3").
  // Create a free Firebase Realtime Database (steps in HOSTING.md) and paste its link here,
  // e.g. "https://your-project-default-rtdb.firebaseio.com". Leave blank to keep it hidden.
  live: { databaseURL: "https://minder-faa09-default-rtdb.firebaseio.com" },

  // Google Analytics 4: paste your Measurement ID here (looks like "G-ABC123XYZ").
  // analytics.google.com → Admin → Data streams → your website. Leave blank to keep it off.
  googleAnalytics: "G-6E166C3X52",

  // Optional: a Looker Studio report of your Google Analytics, shown inside the unlocked panel.
  // lookerstudio.google.com → create a report from Google Analytics → Share → Embed report → paste the embed URL here.
  analyticsEmbed: "",

  // Google Tag Manager container (manages Google Analytics and other tags from tagmanager.google.com)
  googleTagManager: ""   // was GTM-WTZCNTXN; off so visits aren't counted twice now Analytics is connected directly
};

// The whole site's content. Add a project by appending an object here.
//
// A selection, not the full list -- the rest is on GitHub, linked below the grid.
//
//   name      required
//   tagline   required — the pitch, in two lines on a desktop card (about 50 characters)
//   blurb     required — 2–4 sentences: the moment it's for, what it does, the detail that shows the judgement;
//             feature lists stay in the README
//   tags      required — short, lowercase-ish; shown as chips
//   repo      required — full URL
//   video     optional — a short muted MP4 under img/, played while the card has attention
//   poster    with video — a still taken from the clip
//   posterAt  with video — the second the poster was taken at; a stopped clip rewinds there

const PROJECTS = [
  {
    name: "WebTime",
    tagline: "Spend your browsing time on purpose.",
    blurb:
      "A browser extension that turns browsing into sessions you start on purpose. When a session ends, the site rests for a cooldown; end one early and the unused time rolls over. The tools are strict enough to actually lower usage and lenient enough that you keep the extension installed.",
    tags: ["TypeScript", "browser extension"],
    repo: "https://github.com/andres-al-campos/WebTime",
    video: "img/webtime.mp4",
    poster: "img/webtime.jpg",
    posterAt: 7.0,
  },
  {
    name: "Ansa",
    tagline: "Turn a big task into a next step you can do.",
    blurb:
      "A to-do list where every task is a tree. Zoom in on just the part in front of you, and each branch shows the progress of everything under it, so a big project stops feeling like a list that only grows. It runs on the Mac and the iPhone, and an AI agent can work in it too.",
    tags: ["TypeScript", "React", "Swift", "Electron", "SQLite", "MCP"],
    repo: "https://github.com/andres-al-campos/Ansa",
    video: "img/ansa.mp4",
    poster: "img/ansa.jpg",
    posterAt: 23.6,
  },
  {
    name: "Sundial",
    tagline: "Simulate a sunset indoors that ends with your day.",
    blurb:
      "A menu bar app that moves your monitor's brightness and your Philips Hue smart bulbs together, so you never have to touch a slider. By day the screen follows the room's light through the Mac's light sensor; after dark, it simulates a sunset on both that ends at your bedtime.",
    tags: ["Swift", "macOS", "DDC", "Philips Hue"],
    repo: "https://github.com/andres-al-campos/Sundial",
    video: "img/sundial.mp4",
    poster: "img/sundial.jpg",
    posterAt: 21.0,
  },
  {
    name: "Momus",
    tagline: "Know what it's like to live there, before you apply.",
    blurb:
      "An apartment can look good in its photos and still be a year's lease you'd rather not sign. Momus is a browser extension that reads every Google Maps review for a place and analyzes their statistics to check whether they're genuine. It also pulls out what residents complain about, from leaks to management, before you spend a weekend on tours.",
    tags: ["JavaScript", "browser extension", "distribution analysis"],
    repo: "https://github.com/andres-al-campos/Momus",
    video: "img/momus.mp4",
    poster: "img/momus.jpg",
    posterAt: 11.5,
  },
  {
    name: "Winnow",
    tagline: "Find the employers whose ratings you can believe.",
    blurb:
      "Many companies above 4.0 on Glassdoor have had a review push behind them, so the average alone proves little. Winnow scores many companies at once on whether their reviews look organic: the shape of the ratings, former employees against current ones, and how the score has moved over time.",
    tags: ["Python", "CLI", "SQLite", "sentiment analysis", "scraping"],
    repo: "https://github.com/andres-al-campos/Winnow",
    video: "img/winnow.mp4",
    poster: "img/winnow.jpg",
    posterAt: 10.6,
  },
  {
    name: "Chronicle",
    tagline: "Find what you decided with Claude, months later.",
    blurb:
      "A searchable archive of your Claude conversations, built on your own machine. Every conversation gets a short summary, and those roll up into half-month, quarter and year entries, so you can look back at what you decided six months ago. An MCP server lets Claude read it back to you, quoting what you actually said.",
    tags: ["Python", "MCP", "browser extension"],
    repo: "https://github.com/andres-al-campos/Chronicle",
    video: "img/chronicle.mp4",
    poster: "img/chronicle.jpg",
    posterAt: 29.0,
  },
  {
    name: "ReSign",
    tagline: "Keep your vibe-coded iOS apps from expiring.",
    blurb:
      "Sideloaded apps stop opening when their signature runs out. ReSign watches your Xcode projects from the menu bar and reinstalls each app to your iPhone two hours before it expires. If Xcode has signed you out or your iPhone is out of reach, it says so, holds the build, and finishes it on its own once you sign back in or the phone is back.",
    tags: ["Swift", "macOS"],
    repo: "https://github.com/andres-al-campos/ReSign",
    slides: [
      { src: "img/resign-1.jpg", caption: "Apps on a free Apple account stop opening 7 days after they're built. Ansa has a day left." },
      { src: "img/resign-2.jpg", caption: "ReSign rebuilds it and reinstalls it on the iPhone." },
      { src: "img/resign-3.jpg", caption: "Ansa is good for another 7 days. Left alone, ReSign does this 2 hours before expiry." },
      { src: "img/resign-4.jpg", caption: "Set once: the folder it watches and the phone it installs to." },
    ],
  },
  {
    name: "Vault",
    tagline: "Archive a YouTube channel you love.",
    blurb:
      "A macOS app that downloads a whole YouTube channel, then its new videos as they're uploaded. Every video shows as a card, so you can take the whole channel or pick a few, and a record in the channel's folder means it only ever fetches what's new. Everything plays in its own player, and each video picks up where you stopped.",
    tags: ["Rust", "Tauri", "JavaScript", "macOS", "yt-dlp"],
    repo: "https://github.com/andres-al-campos/Vault",
    video: "img/vault.mp4",
    poster: "img/vault.jpg",
    posterAt: 3.2,
  },
  {
    name: "Etymon",
    tagline: "Find the word that links a set of words.",
    blurb:
      "Give it cat and lion and it finds the words close to both, with the path it walked to each: lion, leopard, cats. It's for word games, brainstorming, or naming the category a list belongs to. It runs a quick overlap of nearest neighbours and a deeper walk through a graph of word embeddings, then ranks every candidate by its strongest link.",
    tags: ["Python", "local server", "CLI", "embeddings", "graph search"],
    repo: "https://github.com/andres-al-campos/Etymon",
    video: "img/etymon.mp4",
    poster: "img/etymon.jpg",
    posterAt: 12.7,
  },
];

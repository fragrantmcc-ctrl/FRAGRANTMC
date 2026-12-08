/* =========================================================
   FRAGRANT MC — SETTINGS
   Edit this file to change the server info, music, staff,
   how-to-play steps, leaderboards, vote sites and store items.
   No other file needs changing.
   ========================================================= */
const CONFIG = {
  serverName: 'FRAGRANT MC',
  serverAddress: 'play.fragrantmc.fun',   // Java IP (also the Bedrock IP)
  bedrockAddress: 'play.fragrantmc.fun',
  javaPort: 25697,        // hidden from players; only used to check who is online
  bedrockPort: 19164,     // shown to players
  discordUrl: 'https://discord.gg/ZkBN6f4KQY',
  currency: '₱',

  /* ---------- Music player (bottom-right vinyl) ----------
     Put your MP3 in assets/audio/ and list it here.
     Add more tracks to the list and they play one after another. */
  music: {
    enabled: true,
    volume: 0.35,                                   // 0 – 1
    tracks: [
      { title: 'Fragrant Theme', src: 'assets/audio/music.mp3' }
      // { title: 'Second Song', src: 'assets/audio/second.mp3' },
    ]
  },

  /* ---------- Button sound effects (generated in the browser) ---------- */
  sfx: { enabled: true, volume: 0.5 },

  /* ---------- Vote page ---------- */
  voteSites: [
    { name: 'Vote Site 1', url: 'https://www.minecraftiplist.com/server/FragrantMC-45959', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 2', url: 'https://minecraft-mp.com/server-s364599', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 3', url: 'https://minecraftservers.org/server/693844', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 4', url: 'https://mcvoting.com/fragrant-mc', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 5', url: 'https://www.minecraftiplist.com/server/FragrantMC-44728', reward: '1 Vote Key + Ingame rewards' }
    // Optional per site:  label: 'Open site'   (text on the button)
  ],

  /* ---------- Staff page ----------
     name  : Minecraft username (their skin is loaded and waves at visitors)
     ranks : one or more badges, e.g. ['OWNER', 'DEVELOPER']
     motd  : the message shown when someone hovers/taps the character
     skin  : (optional) your own skin file, e.g. 'assets/skins/name.png' — good for Bedrock names
     slim  : (optional) true if the skin has slim "Alex" arms
     hearts: (optional) 1–10, overrides the rank's default hearts            */
  staff: [
    { name: 'GengGinerr', ranks: ['OWNER', 'DEVELOPER'], motd: 'Building a world worth coming back to.' },
    { name: 'Krimmmmm',   ranks: ['MODERATOR'],          motd: 'One warning is a courtesy. The second is a consequence.' },
    { name: 'SnowFroste', ranks: ['HELPER'],             motd: 'Ruthlessness is mercy upon ourselves.' },
    { name: '.galvsteel', ranks: ['STAFF'], motd: 'Here to keep things fair, friendly, and fun.' },
    { name: 'santosdavid0516', ranks: ['SUPPORTER'], motd: 'Always ready to help, guide, and make every player feel welcome.'},
    { name: '_GamerRush', ranks: ['SUPPORTER'], motd: 'Always ready to help, guide, and make every player feel welcome.'}
  ],

  /* Badge colours + default hearts for each rank (add your own ranks here) */
  rankStyles: {
    OWNER:     { color: '#ff9f43', hearts: 10 },
    DEVELOPER: { color: '#4d8dff', hearts: 10 },
    ADMIN:     { color: '#ff5d73', hearts: 10 },
    MODERATOR: { color: '#ff7ac6', hearts: 9 },
    BUILDER:   { color: '#34d27b', hearts: 8 },
    HELPER:    { color: '#2dd4bf', hearts: 7 },
    STAFF:     { color: '#a46bff', hearts: 7 }
  },

  /* ---------- How to Play page ----------
     Each step has a PNG slot. Put your screenshots in
     assets/images/howto/ using the file names below (or change them).
     {ip} and {port} are replaced automatically.                        */
  showSlotHints: true,   // shows the file name inside empty image slots; set false when done
  howToPlay: {
    java: [
      { title: 'Open Multiplayer', text: 'Launch Minecraft: Java Edition and click <b>Multiplayer</b> on the main menu.', image: 'assets/images/howto/java-1.png' },
      { title: 'Add Server', text: 'Click <b>Add Server</b> at the bottom of the screen.', image: 'assets/images/howto/java-2.png' },
      { title: 'Enter the IP', text: 'Type any name (like FRAGRANT MC) and put <code>{ip}</code> in <b>Server Address</b>. No port needed.', image: 'assets/images/howto/java-3.png' },
      { title: 'Join & play', text: 'Click <b>Done</b>, select the server and press <b>Join Server</b>. See you in game!', image: 'assets/images/howto/java-4.png' }
    ],
    bedrock: [
      { title: 'Open Servers', text: 'Launch Minecraft: Bedrock Edition, press <b>Play</b> and open the <b>Servers</b> tab.', image: 'assets/images/howto/bedrock-1.png' },
      { title: 'Add Server', text: 'Scroll to the bottom of the list and press <b>Add Server</b>.', image: 'assets/images/howto/bedrock-2.png' },
      { title: 'Enter the IP and port', text: 'Server Name: FRAGRANT MC<br>Server Address: <code>{ip}</code><br>Port: <code>{port}</code>', image: 'assets/images/howto/bedrock-3.png' },
      { title: 'Save & join', text: 'Press <b>Save</b>, tap the server and hit <b>Join Server</b>. Bedrock names may start with a dot (.) in game.', image: 'assets/images/howto/bedrock-4.png' }
    ]
  },

  /* ---------- Leaderboards ----------
     The website cannot read Minecraft stats by itself. Your server (or a small
     script/plugin) writes a JSON file and the site reads it. Format and
     instructions: assets/data/README.txt                                    */
  leaderboard: {
    dataUrl: 'assets/data/leaderboards.json',
    refreshSeconds: 120,
    categories: [
      { id: 'customer', title: 'Top Customer',     unit: 'spent',   icon: '💎', format: 'currency' },
      { id: 'richest',  title: 'Richest Player',   unit: 'balance', icon: '💰', format: 'number' },
      { id: 'voter',    title: 'Top Voter',        unit: 'votes',   icon: '🗳️', format: 'number' },
      { id: 'kills',    title: 'Most Kills',       unit: 'kills',   icon: '⚔️', format: 'number' },
      { id: 'deaths',   title: 'Most Deaths',      unit: 'deaths',  icon: '💀', format: 'number' },
      { id: 'mined',    title: 'Most Blocks Mined', unit: 'blocks', icon: '⛏️', format: 'number' },
      { id: 'playtime', title: 'Most Playtime',    unit: 'played',  icon: '⏳', format: 'duration' }   // value in seconds
    ]
  },

  /* ---------- Store ----------
     servers: if you list more than one, buyers are asked
     "Which server is this for?" when adding to the bag.      */
  servers: ['Survival'],

  categories: [
    { id: 'ranks', name: 'Ranks' },
    { id: 'keys',  name: 'Crate Keys' }
  ],

  products: [
    { id: 'skyempire', category: 'ranks', name: 'SKYEMPIRE RANK', price: 200,
      desc: 'Rank for 1 month. Ask staff for the full perk list.',
      image: 'assets/images/rank-skyempire.png' },
    { id: 'cos1', category: 'keys', name: 'STARLIGHT KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-01.png' },
    { id: 'cos2', category: 'keys', name: 'GEARWORKS KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-02.png' },
    { id: 'cos3', category: 'keys', name: 'FAIRY KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-03.png' },
    { id: 'cos4', category: 'keys', name: 'DEMONLORD KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-04.png' },
    { id: 'cos5', category: 'keys', name: 'SAKURA KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-05.png' },
    { id: 'cos6', category: 'keys', name: 'STEAMSPARKS KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-06.png' },
    { id: 'cos7', category: 'keys', name: 'BONITA KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-07.png' },
    { id: 'cos8', category: 'keys', name: 'GALAXIAL KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-08.png' }
  ]
};

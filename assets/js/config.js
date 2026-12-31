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
  javaPort: 19010,        // hidden from players; only used to check who is online
  bedrockPort: 12002,     // shown to players
  discordUrl: 'https://discord.gg/ZkBN6f4KQY',
  pingUrl: 'https://dark-term-8763.mharjobalmes5.workers.dev/',
  currency: '₱',

  /* ---------- Entry gate ----------
     loadingSeconds   : how long the loading screen shows when someone opens the site
     verify           : true = show the "click the diamond" human check after loading
     rememberVerified : true = only ask once per browser tab (false = every visit)  */
  gate: { loadingSeconds: 5, verify: true, rememberVerified: true },

  /* ---------- Music panel (bottom-left) ----------
     Visitors type or click /playsound to play and /stop sound to stop.
     The panel can be hidden and a little ♪ icon stays.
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
     status  : (optional) 'online' (green, default) | 'idle' (yellow) | 'dnd' (red) | 'offline' (grey)
     tz      : (optional) timezone chip, e.g. 'PHT' or 'UTC'
     activity: (optional) the small line at the bottom, e.g. 'Building the new spawn'    */
  staff: [
    { name: 'GengGinerr', ranks: ['OWNER', 'DEVELOPER'], motd: 'Building a world worth coming back to.', status: 'idle' },
    { name: 'Krimmmmm',   ranks: ['MODERATOR'],          motd: 'One warning is a courtesy. The second is a consequence.' },
    { name: 'santosdavid0516', ranks: ['MODERATOR'], motd: 'Always ready to help, guide, and make every player feel welcome.'},
    { name: '.galvsteel', ranks: ['STAFF'], motd: 'Here to keep things fair, friendly, and fun.' },
    { name: '.JaiLunariX', ranks: ['SUPPORTER'], motd: 'Always ready to help, guide, and make every player feel welcome.'},
    { name: 'carrothead', ranks: ['SUPPORTER'], motd: 'Bigyan moko 5 mins Mag iisip pa ko ng pang malupitang line.'},
  ],

  /* Staff skin picture. pose: 'default', 'relaxing', 'walking', 'crossed', 'cheering'…  crop: 'bust' | 'full' | 'face'
     (rendered by starlightskins.lunareclipse.studio — if it is ever down, the page falls back to a body render) */
  skinRender: { pose: 'default', crop: 'bust' },

  /* Badge colours for each rank, listed from highest to lowest (add your own ranks here).
     activity = the default bottom line on a staff card for that rank.            */
  rankStyles: {
    OWNER:     { color: '#ffc542', activity: 'Leading FRAGRANT MC' },
    DEVELOPER: { color: '#8f7bff', activity: 'Building new features' },
    HEADADMIN: { color: '#ff7a8a', label: 'HeadAdmin', activity: 'Managing the team' },
    ADMIN:     { color: '#ff5d73', activity: 'Available for support' },
    MODERATOR: { color: '#5cc8ff', activity: 'Keeping chat friendly' },
    STAFF:     { color: '#a46bff', activity: 'On the team' },
    HELPER:    { color: '#2dd4bf', activity: 'Helping new players' },
    BUILDER:   { color: '#34d27b', activity: 'Building the world' },
    SUPPORTER: { color: '#ff9ad5', activity: 'Welcoming players' }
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
      desc: 'Rank for 1 month. Click to see what it includes.',
      duration: '1 month',
      details: 'The SKYEMPIRE rank unlocks these perks on FRAGRANT MC for one month.',
      perks: [
        '/fly',
        '/heal',
        '/feed',
        '/glow',
        '/kit: Exclusive SkyEmpire Kit',
        'Unlimited /sethome',
        '₱100,000 In-Game Money',
        '20,000 Claim Blocks',
        '5 Player Vaults',
        'Full /shop Access'
      ],
      image: 'assets/images/rank-skyempire.png' },
    { id: 'cos1', category: 'keys', name: 'STARLIGHT KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-01.png' },
    { id: 'cos2', category: 'keys', name: 'GEARWORKS KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-02.png' },
    { id: 'cos3', category: 'keys', name: 'FAIRY KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-03.png' },
    { id: 'cos4', category: 'keys', name: 'DEMONLORD KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-04.png' },
    { id: 'cos5', category: 'keys', name: 'SAKURA KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-05.png' },
    { id: 'cos6', category: 'keys', name: 'STEAMSPARKS KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-06.png' },
    { id: 'cos7', category: 'keys', name: 'BONITA KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-07.png' },
    { id: 'cos8', category: 'keys', name: 'GALAXIAL KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-08.png' },
    { id: 'cos8', category: 'keys', name: 'GALAXIAL KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-08.png' },
    { id: 'cos9',  category: 'keys', name: 'MARIPOSA KEY',  price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-09.png' },
    { id: 'cos10', category: 'keys', name: 'MOONVEIL KEY', price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-10.png' },
    { id: 'cos11', category: 'keys', name: 'LUXENTURA KEY',  price: 50, desc: 'One key for this cosmetic.', image: 'assets/images/cosmetic-11.png' }
  ]
};

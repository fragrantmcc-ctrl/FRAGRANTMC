/* =========================================================
   FRAGRANT MC — SETTINGS
   Edit this file to change the server info, staff, vote
   sites and store items. No other file needs changing.
   ========================================================= */
const CONFIG = {
  serverName: 'FRAGRANT MC',
  serverAddress: 'play.fragrantmc.fun',
  javaPort: 25697,        // hidden from players; only used to check who is online
  bedrockPort: 19164,     // shown to players
  discordUrl: 'https://discord.gg/ZkBN6f4KQY',
  currency: '₱',

  /* ---------- Vote page ---------- */
  voteSites: [
    { name: 'Vote Site 1', url: 'https://www.minecraftiplist.com/server/FragrantMC-45959', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 2', url: 'https://minecraft-mp.com/server-s364599', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 3', url: 'https://minecraftservers.org/server/693844', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 4', url: 'https://mcvoting.com/fragrant-mc', reward: '1 Vote Key + Ingame rewards' },
    { name: 'Vote Site 5', url: 'https://www.minecraftiplist.com/server/FragrantMC-44728', reward: '1 Vote Key + Ingame rewards' }
  ],

  /* ---------- Staff page (use Minecraft usernames; their full skins are shown) ---------- */
  staff: [
    { group: 'OWNER',     members: ['GengGinerr'] },
    { group: 'DEVELOPER', members: ['GengGinerr'] },
    { group: 'MODERATOR', members: ['Krimmmmm'] },
    { group: 'HELPER',    members: ['SnowFroste'] },          // empty = shows "No helpers yet"
    { group: 'STAFF',     members: ['seannn2001', '.galvsteel'] },
  ],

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

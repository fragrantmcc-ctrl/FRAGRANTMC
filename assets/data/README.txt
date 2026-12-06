LEADERBOARD DATA (manual)
=========================
Edit leaderboards.json and type the player names, best first (top 10 shown).
No numbers needed:

{
  "demo": false,        <- set to false to hide the "sample data" banner
  "boards": {
    "customer": ["Steve", "Alex"],
    "richest":  ["Steve", "Alex"],
    "voter":    ["Steve", "Alex"],
    "kills":    ["Steve", "Alex"],
    "deaths":   ["Steve", "Alex"],
    "mined":    ["Steve", "Alex"],
    "playtime": ["Steve", "Alex"]
  }
}

Optional: add a number for any player using { "name": "Steve", "value": 120 }
(playtime value is in seconds).

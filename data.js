// Everything about the event lives here. script.js only draws it.
//
// To add a day's icebreakers, fill in its tasks:
//   tasks: ['First challenge', 'Second challenge'],
// Ticks are saved by position, so don't reorder a list once people are using it.
// As soon as any day has tasks, the page counts your ticks instead of asking for a number.

const EVENT_START = Date.UTC(2026, 11, 26, 18, 0);
const EVENT_END = Date.UTC(2027, 0, 3, 7, 59);

// An id names both the saved tick and the picture (img/<id>.webp), so keep it
// the same even if a reward gets renamed.
const DROPS = [
  { id: 'snow-storm', name: 'Snow Storm', type: 'Emote', streamer: 'Any Minecraft stream', site: 'Twitch', url: 'https://www.twitch.tv/directory/category/minecraft' },
  { id: 'ice-dancer', name: 'Ice Dancer', type: 'Emote', streamer: 'WithMayX', team: 'Arctic Allays', site: 'Twitch', url: 'https://www.twitch.tv/withmayx' },
  { id: 'sweater-winter', name: 'Sweater Weather', type: 'Top', streamer: 'Willyrex', team: 'Arctic Allays', site: 'Twitch', url: 'https://www.twitch.tv/willyrex' },
  { id: 'burn-zombie-burn', name: 'Burn Zombie Burn', type: 'Emote', streamer: 'bekyamon', team: 'Frosty Foxes', site: 'Twitch', url: 'https://www.twitch.tv/bekyamon', note: 'Twitch calls it "Defrosting".' },
  { id: 'a-lot-l-warmer', name: "A Lot'l Warmer", type: 'Outerwear', streamer: 'VEGETTA777', team: 'Frosty Foxes', site: 'Twitch', url: 'https://www.twitch.tv/vegetta777' },
  { id: 'fox-dive', name: 'Fox Dive', type: 'Emote', streamer: 'paracetamor', team: 'Frozen Frostbites', site: 'Twitch', url: 'https://www.twitch.tv/paracetamor' },
  { id: 'brain-freeze', name: 'Brain Freeze', type: 'Headwear', streamer: 'Philza', team: 'Frozen Frostbites', site: 'Twitch', url: 'https://www.twitch.tv/philza' },
  { id: 'cold-fish', name: 'Cold Fish', type: 'Headwear', streamer: 'Any Minecraft stream', site: 'TikTok', url: 'https://www.tiktok.com/live', note: 'The wiki says 3 minutes, but Mojang says 15.' },
];

const DAYS = [
  {
    date: 'Dec 26',
    needed: 5,
    items: [
      { id: 'sssssnow-bootsssss', name: 'Sssssnow Bootsssss', type: 'Footwear', team: 'Frozen Frostbites' },
      { id: 'toasty-boots', name: 'Toasty Boots', type: 'Footwear', team: 'Frosty Foxes' },
      { id: 'brrrr-boots', name: 'Brrrr Boots', type: 'Footwear', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
  {
    date: 'Dec 27',
    needed: 10,
    items: [
      { id: 'squishy-mittens', name: 'Squishy Mittens', type: 'Gloves', team: 'Frozen Frostbites' },
      { id: 'moo-mitts', name: 'Moo Mitts', type: 'Gloves', team: 'Frosty Foxes' },
      { id: 'blizzard-brrruisers', name: 'Blizzard Brrruisers', type: 'Gloves', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
  {
    date: 'Dec 28',
    needed: 15,
    items: [
      { id: 'very-berry-pants', name: 'Very Berry Pants', type: 'Bottoms', team: 'Frozen Frostbites' },
      { id: 'strider-snow-pants', name: 'Strider Snow Pants', type: 'Bottoms', team: 'Frosty Foxes' },
      { id: 'rotten-weather-pants', name: 'Rotten Weather Pants', type: 'Bottoms', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
  {
    date: 'Dec 29',
    needed: 20,
    items: [
      { id: 'gooey-goggles', name: 'Gooey Goggles', type: 'Headwear', team: 'Frozen Frostbites' },
      { id: 'nether-vision-goggles', name: 'Nether Vision Goggles', type: 'Headwear', team: 'Frosty Foxes' },
      { id: 'spruced-up-goggles', name: 'Spruced Up Goggles', type: 'Headwear', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
  {
    date: 'Dec 30',
    needed: 25,
    items: [
      { id: 'zipped-up-zombie', name: 'Zipped Up Zombie', type: 'Outerwear', team: 'Frozen Frostbites' },
      { id: 'cowzy-pullover', name: 'Cowzy Pullover', type: 'Top', team: 'Frosty Foxes' },
      { id: 'snow-day-coat', name: 'Snow Day Coat', type: 'Outerwear', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
  {
    date: 'Dec 31',
    needed: 30,
    items: [
      { id: 'head-hooper', name: 'Head Hooper', type: 'Headwear', team: 'Frozen Frostbites' },
      { id: 'hot-chocolate', name: 'Hot Chocolate', type: 'Headwear', team: 'Frosty Foxes' },
      { id: 'snoozing-snow-fox', name: 'Snoozing Snow Fox', type: 'Headwear', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
  {
    date: 'Jan 1',
    needed: 35,
    items: [
      { id: 'head-in-the-clouds', name: 'Head in the Clouds', type: 'Headwear', team: 'Frozen Frostbites' },
      { id: 'strider-rider', name: 'Strider Rider', type: 'Headwear', team: 'Frosty Foxes' },
      { id: 'defrosting-cap', name: 'Defrosting Cap', type: 'Headwear', team: 'Arctic Allays' },
    ],
    tasks: [],
  },
];

const CAPES = [
  { id: 'pounce-cape', name: 'Pounce Cape', detail: 'Frosty Foxes cape' },
  { id: 'winter-wings-cape', name: 'Winter Wings Cape', detail: 'Arctic Allays cape' },
  { id: 'cold-shoulder-cape', name: 'Cold Shoulder Cape', detail: 'Frozen Frostbites cape' },
  { id: 'avalanche-cape', name: 'Avalanche Cape', detail: 'Be on the winning team, or complete all 56 icebreakers' },
];

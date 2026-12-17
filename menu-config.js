// ---------------------------------------------------------------------------
// Menu content. Edit this file to add/remove tabs and sections.
// Each tab has a layout and a list of sections; each section scrolls on its own.
// ---------------------------------------------------------------------------

// --- Sample data (swap for your game's real state) ---
const ICONS = ['🗡️','🛡️','🏹','🧪','💎','📜','🍖','🔑','🪓','🔮','🧿','🪙','🥾','🧤','⛑️','📿','🍄','🦴','🪵','🧱'];
const NAMES = ['Iron Sword','Oak Shield','Hunter Bow','Health Potion','Sapphire','Old Scroll','Roast Meat','Rusty Key','War Axe','Mystic Orb','Ward Charm','Gold Coin','Leather Boots','Gloves','Helmet','Prayer Beads','Glowcap','Bone','Driftwood','Stone Brick'];
const RARITIES = ['common','common','uncommon','common','rare','uncommon','common','common','rare','epic','rare','common','uncommon','common','uncommon','rare','common','common','common','common'];

function makeItems(n) {
  return Array.from({ length: n }, (_, i) => {
    const k = i % ICONS.length;
    return {
      id: 'item' + i,
      name: NAMES[k],
      icon: ICONS[k],
      rarity: i === 7 ? 'legendary' : RARITIES[k],
      qty: [3, 6, 11, 16, 19].includes(k) ? 1 + (i * 7) % 20 : 1,
      tags: [RARITIES[k], k < 3 || k === 8 ? 'Weapon' : 'Misc'],
      description: `A ${NAMES[k].toLowerCase()} found somewhere in the world. Useful, probably.`,
      stats: { Weight: (1 + (k % 5) * 0.5).toFixed(1), Value: 10 + k * 13 },
      actions: [
        { label: 'Use',  onClick: it => console.log('Use', it.name) },
        { label: 'Drop', onClick: it => console.log('Drop', it.name) },
      ],
    };
  });
}

const QUESTS = [
  ['The Lost Caravan', 'Find the missing merchants on the north road', '⚔️'],
  ['Herbalist\'s Request', 'Gather 10 Glowcaps from the marsh', '🍄'],
  ['Bandit Camp', 'Clear out the camp near Redwater', '🏕️'],
  ['Old Debts', 'Collect payment from the blacksmith', '🪙'],
  ['A Letter Home', 'Deliver the soldier\'s letter to Brindle', '✉️'],
  ['The Silent Bell', 'Investigate the chapel tower', '🔔'],
  ['Wolves at the Gate', 'Hunt the pack attacking the farms', '🐺'],
  ['Into the Deep', 'Explore the flooded mine', '⛏️'],
  ['Crown of Ash', 'Recover the burned king\'s relic', '👑'],
  ['Ferryman', 'Repair the river crossing', '⛵'],
  ['Night Market', 'Find the hidden trader', '🌙'],
  ['Stargazer', 'Chart three constellations', '✨'],
];
const questItems = (from, to, done) => QUESTS.slice(from, to).map(([title, sub, icon], i) => ({
  id: 'q' + (from + i), title, sub, icon,
  right: done ? '✓' : `Lv ${3 + (from + i) * 2}`,
  name: title,
  tags: [done ? 'Completed' : 'Active', i % 2 ? 'Side' : 'Main'],
  description: `${sub}. Speak to the quest giver for more details.`,
  stats: { Reward: `${100 + i * 40} gold`, XP: 250 + i * 75 },
}));

// --- The menu definition ---
const menuConfig = {
  title: 'Menu',
  openKeys: ['Escape', 'Tab'],
  tabs: [
    {
      id: 'inventory', label: 'Inventory', icon: '🎒', layout: 'sidebar-3',
      sections: [
        { id: 'equipped', title: 'Equipped', type: 'list', target: 'details',
          items: makeItems(20).slice(0, 8).map(it => ({ ...it, title: it.name, sub: it.tags.join(' · ') })) },
        { id: 'bag', title: 'Backpack', type: 'grid', target: 'details', capacity: 80, items: makeItems(54) },
        { id: 'details', title: 'Details', type: 'detail', placeholder: 'Select an item' },
      ],
    },
    Teleports.tab,
    {
      id: 'character', label: 'Character', icon: '🧙', layout: 'columns-3',
      sections: [
        { id: 'attributes', title: 'Attributes', type: 'stats', stats: [
          { label: 'Health', value: 84, max: 100, color: '#e5534b' },
          { label: 'Stamina', value: 62, max: 100, color: '#3fb950' },
          { label: 'Mana', value: 45, max: 100, color: '#388bfd' },
          { label: 'Strength', value: 18, max: 30 },
          { label: 'Dexterity', value: 22, max: 30 },
          { label: 'Intellect', value: 12, max: 30 },
          { label: 'Charisma', value: 15, max: 30 },
          { label: 'Luck', value: 9, max: 30 },
          { label: 'Fire Res.', value: 30, max: 100 },
          { label: 'Frost Res.', value: 15, max: 100 },
          { label: 'Poison Res.', value: 50, max: 100 },
          { label: 'Carry Weight', value: 112, max: 200 },
        ] },
        { id: 'skills', title: 'Skills', type: 'list', target: 'skill-info',
          items: ['Swordsmanship','Archery','Blocking','Alchemy','Lockpicking','Sneak','Speech','Smithing','Enchanting','Restoration','Destruction','Illusion','Pickpocket','Cooking','Fishing']
            .map((n, i) => ({ id: n, title: n, name: n, sub: `Rank ${1 + (i * 3) % 10}`, right: `${(i * 17) % 100}%`,
              description: `Improves your ability with ${n.toLowerCase()}.`, tags: ['Skill'] })) },
        { id: 'skill-info', title: 'Skill Info', type: 'detail', placeholder: 'Select a skill' },
      ],
    },
    {
      id: 'quests', label: 'Quests', icon: '📜', layout: 'sidebar',
      sections: [
        { id: 'active', title: 'Active', type: 'list', target: 'quest-info', items: questItems(0, 8, false) },
        { id: 'quest-info', title: 'Quest Details', type: 'detail', span: 2, placeholder: 'Select a quest' },
        { id: 'done', title: 'Completed', type: 'list', target: 'quest-info', items: questItems(8, 12, true) },
      ],
    },
    {
      id: 'settings', label: 'Settings', icon: '⚙️', layout: 'columns-2',
      sections: [
        { id: 'graphics', title: 'Graphics', type: 'settings', settings: [
          { key: 'resolution', label: 'Resolution', kind: 'select', options: ['1280×720','1920×1080','2560×1440','3840×2160'], default: '1920×1080' },
          { key: 'fullscreen', label: 'Fullscreen', kind: 'toggle', default: true },
          { key: 'vsync', label: 'V-Sync', kind: 'toggle', default: true },
          { key: 'quality', label: 'Quality Preset', kind: 'select', options: ['Low','Medium','High','Ultra'], default: 'High' },
          { key: 'fov', label: 'Field of View', kind: 'range', min: 60, max: 120, default: 90 },
          { key: 'brightness', label: 'Brightness', kind: 'range', default: 50 },
          { key: 'shadows', label: 'Shadows', kind: 'select', options: ['Off','Low','High'], default: 'High' },
          { key: 'bloom', label: 'Bloom', kind: 'toggle', default: true },
          { key: 'motionblur', label: 'Motion Blur', kind: 'toggle', default: false },
          { key: 'fpscap', label: 'FPS Cap', kind: 'select', options: ['30','60','120','144','Unlimited'], default: '60' },
        ] },
        { id: 'audio', title: 'Audio', type: 'settings', settings: [
          { key: 'master', label: 'Master Volume', kind: 'range', default: 80 },
          { key: 'music', label: 'Music', kind: 'range', default: 60 },
          { key: 'sfx', label: 'Sound Effects', kind: 'range', default: 75 },
          { key: 'voice', label: 'Voice', kind: 'range', default: 90 },
          { key: 'subtitles', label: 'Subtitles', kind: 'toggle', default: true },
          { key: 'mute_bg', label: 'Mute in Background', hint: 'When the window loses focus', kind: 'toggle', default: true },
        ] },
        { id: 'controls', title: 'Controls', type: 'settings', settings: [
          { key: 'sens', label: 'Mouse Sensitivity', kind: 'range', min: 1, max: 20, default: 8 },
          { key: 'invert', label: 'Invert Y Axis', kind: 'toggle', default: false },
          { key: 'vibration', label: 'Controller Vibration', kind: 'toggle', default: true },
          { key: 'rebind', label: 'Key Bindings', kind: 'button', buttonLabel: 'Edit…' },
        ] },
        { id: 'gameplay', title: 'Gameplay', type: 'settings', settings: [
          { key: 'difficulty', label: 'Difficulty', kind: 'select', options: ['Story','Normal','Hard','Nightmare'], default: 'Normal' },
          { key: 'hud', label: 'Show HUD', kind: 'toggle', default: true },
          { key: 'autosave', label: 'Autosave Interval', hint: 'Minutes', kind: 'range', min: 1, max: 30, default: 5 },
          { key: 'tutorials', label: 'Show Tutorials', kind: 'toggle', default: true },
          { key: 'language', label: 'Language', kind: 'select', options: ['English','Español','Français','Deutsch','日本語'], default: 'English' },
          { key: 'reset', label: 'Reset to Defaults', kind: 'button', buttonLabel: 'Reset' },
        ] },
      ],
    },
  ],
};

const menu = new GameMenu(document.getElementById('menu-root'), menuConfig);
Teleports.attach(menu);

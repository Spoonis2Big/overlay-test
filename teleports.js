/**
 * Teleport interface for the GameMenu, in the style of an RSPS teleport menu.
 *
 *   Categories | Destinations (search, favorites) | Details (map, requirements, Teleport)
 *
 * Usage (see menu-config.js):
 *   tabs: [ ..., Teleports.tab, ... ]
 *   const menu = new GameMenu(root, config);
 *   Teleports.attach(menu);                 // T key opens this tab
 *   menu.on('teleport', dest => { ... });   // move the player in your game
 *
 * Edit CATEGORIES and PLAYER below for your server's own locations and player data.
 */
(function () {
  const h = GameMenu.h;

  // --- Player data used for requirement checks (replace with real values from your server) ---
  const RANKS = ['None', 'Bronze', 'Silver', 'Gold'];
  const PLAYER = {
    combat: 72,
    donator: 1, // index into RANKS
    skills: { Mining: 61, Fishing: 55, Woodcutting: 70, Agility: 48, Thieving: 40, Runecrafting: 35, Farming: 30, Hunter: 52 },
  };

  // --- Destinations ---
  // req: { combat } | { skill: [name, level] } | { rank }   wild: wilderness level (0 = safe)
  // npcs: monsters, bosses or resources shown in the details panel
  const T = (name, desc, o = {}) => ({ name, desc, ...o });
  const CATEGORIES = [
    { id: 'cities', label: 'Cities', icon: '🏰', hue: 210, list: [
      T('Thornwick', 'Home town. Bank, general store, quest board and the starter tutor.', { tags: ['Home', 'Bank', 'Shops'] }),
      T('Highmarsh', 'Trading hub on the river. Grand market and player-run stalls.', { tags: ['Bank', 'Market'] }),
      T('Copperfall', 'Mining town built into the cliffs. Smithing anvils and furnaces.', { tags: ['Bank', 'Furnace'] }),
      T('Port Selwyn', 'Harbour town with ships to the outer islands.', { tags: ['Ships', 'Fishing shop'] }),
      T('Ravensreach', 'Walled northern city. Guards, a magic shop and the mage guild.', { tags: ['Bank', 'Magic shop'] }),
      T('Dunmere', 'Swamp village with a herblore shop and the witch\'s hut.', { tags: ['Herblore'] }),
      T('Ashgrove', 'Elven forest city. Requires combat 50 to pass the wardens.', { tags: ['Bank', 'Bow shop'], req: { combat: 50 } }),
    ] },
    { id: 'training', label: 'Training', icon: '⚔️', hue: 0, list: [
      T('Shell Beach', 'Low-level crabs that never stop respawning. Good for AFK training.', { tags: ['Lv 1–20', 'Safe'], npcs: ['Sand crab', 'Giant shellback'] }),
      T('Goblin Fields', 'Open fields with goblins and their chieftain.', { tags: ['Lv 5–25'], npcs: ['Goblin', 'Goblin archer', 'Goblin chieftain'] }),
      T('Hill Giant Caves', 'Classic big-bones grind. Bring food.', { tags: ['Lv 25–45', 'Multi-combat'], npcs: ['Hill giant', 'Cave spider'], req: { combat: 25 } }),
      T('Fire Imp Pits', 'Imps drop fire runes and charms.', { tags: ['Lv 30–50'], npcs: ['Fire imp', 'Ember sprite'], req: { combat: 30 } }),
      T('Moss Golem Grove', 'Slow golems with high HP. Great XP per hour.', { tags: ['Lv 40–60'], npcs: ['Moss golem', 'Treant sapling'], req: { combat: 40 } }),
      T('Frost Wyrm Nest', 'Bring fire spells or a dragonfire shield.', { tags: ['Lv 60–80', 'Multi-combat'], npcs: ['Frost wyrm', 'Ice whelp'], req: { combat: 60 } }),
      T('Wraith Crypt', 'Undead only damaged by magic or blessed weapons.', { tags: ['Lv 70–90'], npcs: ['Wraith', 'Bone knight'], req: { combat: 70 } }),
      T('Void Rift', 'End-game training. Demons drop rare shards.', { tags: ['Lv 85+', 'Multi-combat'], npcs: ['Rift demon', 'Void stalker'], req: { combat: 85 } }),
    ] },
    { id: 'skilling', label: 'Skilling', icon: '⛏️', hue: 120, list: [
      T('Copperfall Quarry', 'Copper to adamant rocks with a deposit box nearby.', { npcs: ['Copper', 'Iron', 'Coal', 'Adamant'], req: { skill: ['Mining', 1] } }),
      T('Deep Quarry', 'Rune and gem rocks. High-level only.', { npcs: ['Runite', 'Gem rocks'], req: { skill: ['Mining', 75] } }),
      T('Selwyn Pier', 'Shrimp, lobster and swordfish spots.', { npcs: ['Shrimp', 'Lobster', 'Swordfish'], req: { skill: ['Fishing', 1] } }),
      T('Whispering Glade', 'Oak, willow, maple and yew trees.', { npcs: ['Oak', 'Willow', 'Maple', 'Yew'], req: { skill: ['Woodcutting', 1] } }),
      T('Rooftop Course', 'City rooftop agility course with marks of grace.', { npcs: ['Agility marks'], req: { skill: ['Agility', 40] } }),
      T('Thieves\' Bazaar', 'Stalls and pickpocket targets.', { npcs: ['Silk stall', 'Gem stall', 'Merchant'], req: { skill: ['Thieving', 25] } }),
      T('Astral Altar', 'Runecrafting altar for astral runes.', { npcs: ['Astral altar'], req: { skill: ['Runecrafting', 40] } }),
      T('Farming Patches', 'Herb, allotment and tree patches with a tool leprechaun.', { npcs: ['Herb patch', 'Tree patch'], req: { skill: ['Farming', 1] } }),
      T('Hunter Plains', 'Birds, chinchompas and implings.', { npcs: ['Chinchompa', 'Impling'], req: { skill: ['Hunter', 45] } }),
    ] },
    { id: 'minigames', label: 'Minigames', icon: '🎲', hue: 280, list: [
      T('Arena of Trials', 'Survive waves of monsters for points and capes.', { tags: ['Solo', 'Safe death'], req: { combat: 40 } }),
      T('Siege of Brightwall', 'Team-based castle siege. Defend the gate or break it.', { tags: ['Team', 'Safe death'] }),
      T('Duel Pit', 'Challenge other players to one-on-one duels.', { tags: ['PvP', 'Stake'] }),
      T('Fishing Contest', 'Catch the biggest fish before the timer runs out.', { tags: ['Skilling', 'Weekly'] }),
      T('Gauntlet of Echoes', 'Gather resources, craft gear, then fight the Echo.', { tags: ['Solo', 'Hard'], req: { combat: 80 } }),
      T('Vault Raid', 'Group raid through a booby-trapped treasure vault.', { tags: ['Group', '3–5 players'], req: { combat: 90 } }),
    ] },
    { id: 'bosses', label: 'Bosses', icon: '💀', hue: 15, list: [
      T('Gloomfang', 'Giant spider queen. Poison immunity recommended.', { tags: ['Solo'], npcs: ['Gloomfang', 'Spiderlings'], req: { combat: 60 } }),
      T('Ironbark Treant', 'Ancient tree guardian. Weak to fire.', { tags: ['Solo/Group'], npcs: ['Ironbark Treant'], req: { combat: 65 } }),
      T('Molten King', 'Lava-forged king. Prayer drains fast.', { tags: ['Group'], npcs: ['Molten King', 'Magma hound'], req: { combat: 75 } }),
      T('Fen Hydra', 'Three heads, three attack styles.', { tags: ['Solo'], npcs: ['Fen Hydra'], req: { combat: 80 } }),
      T('Sereth, the Frost Queen', 'Freezes you in place. Bring a teleport tab.', { tags: ['Solo'], npcs: ['Sereth'], req: { combat: 85 } }),
      T('Storm Leviathan', 'Sea boss fought from a boat. Ranged only.', { tags: ['Group'], npcs: ['Storm Leviathan'], req: { combat: 90 } }),
      T('Corrupted Archon', 'Wilderness world boss. Huge drops, huge risk.', { tags: ['World boss', 'Multi-combat'], npcs: ['Corrupted Archon'], wild: 35, req: { combat: 70 } }),
    ] },
    { id: 'dungeons', label: 'Dungeons', icon: '🕳️', hue: 260, list: [
      T('Sunken Catacombs', 'Flooded tombs with skeletons and a hidden chest.', { npcs: ['Skeleton', 'Drowned ghoul'], req: { combat: 30 } }),
      T('Brimstone Depths', 'Fire dungeon. Lava damages you without protection.', { npcs: ['Fire giant', 'Hellhound'], req: { combat: 55 } }),
      T('Crystal Hollows', 'Glowing caverns with crystal golems.', { npcs: ['Crystal golem', 'Shardling'], req: { combat: 65 } }),
      T('Old Dwarf Mine', 'Abandoned mine with mithril rocks and angry dwarves.', { npcs: ['Dwarf', 'Mithril rocks'] }),
      T('Slayer Tower', 'Five floors of slayer monsters. Bring a slayer helm.', { npcs: ['Banshee', 'Gargoyle', 'Nechryael'], req: { combat: 50 } }),
    ] },
    { id: 'wilderness', label: 'Wilderness', icon: '☠️', hue: 355, list: [
      T('Edge of Ruin', 'Just over the ditch. Popular for quick PvP fights.', { wild: 1, tags: ['PvP'] }),
      T('Ruined Fort', 'Chaos druids and a lever back to safety.', { wild: 12, tags: ['PvP', 'Lever'], npcs: ['Chaos druid'] }),
      T('Bone Yard', 'Skeletons and big bones. Prayer training at a risk.', { wild: 20, tags: ['PvP'], npcs: ['Skeleton', 'Zombie'] }),
      T('Dark Altar', 'Offer bones here for double prayer XP.', { wild: 38, tags: ['PvP', 'Prayer'] }),
      T('Lava Fields', 'Black dragons and rune rocks deep in the wild.', { wild: 43, tags: ['PvP', 'Multi-combat'], npcs: ['Black dragon', 'Runite rocks'], req: { combat: 60 } }),
      T('Wilderness Resource Area', 'Fenced area with rare resources. Costs gold to enter.', { wild: 51, tags: ['PvP', 'Entry fee'], npcs: ['Dark crab', 'Magic tree'] }),
    ] },
    { id: 'donator', label: 'Donator', icon: '💎', hue: 45, list: [
      T('Donator Zone', 'Bank, all shops and skilling spots in one place.', { tags: ['Bank', 'Shops'], req: { rank: 1 } }),
      T('Resource Islet', 'Private island with boosted resource spawns.', { tags: ['Skilling'], req: { rank: 2 } }),
      T('Elite Isle', 'Exclusive boss instance and an elite store.', { tags: ['Bosses', 'Store'], req: { rank: 3 } }),
    ] },
  ];

  // Give every destination an id, a back-reference to its category and map coordinates.
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ALL = CATEGORIES.flatMap(c => c.list.map(t => {
    const r = rng(c.id + t.name);
    return Object.assign(t, { id: `${c.id}-${slug(t.name)}`, cat: c, x: 2000 + Math.floor(r() * 2000), y: 2500 + Math.floor(r() * 1500) });
  }));
  const byId = Object.fromEntries(ALL.map(t => [t.id, t]));

  // --- State (favorites and recent teleports are kept in localStorage) ---
  const S = {
    menu: null, cat: 'cities', query: '', sel: null, confirm: false, last: null,
    fav: new Set(load('tp.fav', [])),
    recent: load('tp.recent', []),
  };
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }
  function save() {
    try {
      localStorage.setItem('tp.fav', JSON.stringify([...S.fav]));
      localStorage.setItem('tp.recent', JSON.stringify(S.recent));
    } catch { /* storage unavailable: favorites last for this visit only */ }
  }

  // --- Rules ---
  function lockReason(t) {
    const r = t.req || {};
    if (r.combat && PLAYER.combat < r.combat) return `Requires combat level ${r.combat} (you have ${PLAYER.combat})`;
    if (r.skill && (PLAYER.skills[r.skill[0]] || 1) < r.skill[1]) return `Requires ${r.skill[0]} level ${r.skill[1]} (you have ${PLAYER.skills[r.skill[0]] || 1})`;
    if (r.rank && PLAYER.donator < r.rank) return `Requires ${RANKS[r.rank]} donator rank`;
    return null;
  }
  function reqText(t) {
    const r = t.req || {};
    if (r.combat) return `Combat ${r.combat}+`;
    if (r.skill) return r.skill[1] > 1 ? `${r.skill[0]} ${r.skill[1]}+` : `${r.skill[0]}, any level`;
    if (r.rank) return `${RANKS[r.rank]} donator`;
    return 'None';
  }
  function items() {
    const q = S.query.trim().toLowerCase();
    if (q) return ALL.filter(t => [t.name, t.desc, t.cat.label, ...(t.tags || []), ...(t.npcs || [])].join(' ').toLowerCase().includes(q));
    if (S.cat === 'fav') return ALL.filter(t => S.fav.has(t.id));
    if (S.cat === 'recent') return S.recent.map(id => byId[id]).filter(Boolean);
    return CATEGORIES.find(c => c.id === S.cat).list;
  }
  function toggleFav(t) { S.fav.has(t.id) ? S.fav.delete(t.id) : S.fav.add(t.id); save(); }
  function refresh(...ids) { ids.forEach(id => S.menu.refreshSection('teleports', id)); }

  /** Teleport to a destination. Wilderness destinations ask for confirmation first. */
  function teleport(t, confirmed) {
    if (!t || lockReason(t)) return;
    if (t.wild && !confirmed) { S.sel = t; S.confirm = true; refresh('tp-detail'); return; }
    S.confirm = false;
    S.last = t;
    S.recent = [t.id, ...S.recent.filter(id => id !== t.id)].slice(0, 10);
    save();
    S.menu.close();
    S.menu.emit('teleport', t);
    refresh('tp-cats', 'tp-list', 'tp-detail');
  }

  // --- Section: categories ---
  GameMenu.registerSection('tp-categories', el => {
    const rows = [
      { id: 'fav', label: 'Favorites', icon: '★', n: S.fav.size },
      { id: 'recent', label: 'Recent', icon: '🕘', n: S.recent.length },
      null,
      ...CATEGORIES.map(c => ({ id: c.id, label: c.label, icon: c.icon, n: c.list.length })),
    ];
    const list = h('div', { class: 'list' });
    for (const r of rows) {
      if (!r) { list.append(h('div', { class: 'tp-sep' })); continue; }
      const b = h('button', { type: 'button', class: `list-item tp-cat${S.cat === r.id && !S.query ? ' selected' : ''}` },
        h('span', { class: 'li-icon' }, r.icon), h('span', { class: 'li-main li-title' }, r.label), h('span', { class: 'li-right' }, r.n));
      b.addEventListener('click', () => {
        Object.assign(S, { cat: r.id, query: '', sel: null, confirm: false });
        refresh('tp-cats', 'tp-list', 'tp-detail');
      });
      list.append(b);
    }
    el.append(list);
  });

  // --- Section: destination list with search ---
  GameMenu.registerSection('tp-list', (el, s, ctx) => {
    const title = ctx.header.firstChild;
    const search = h('input', { type: 'search', class: 'tp-search', placeholder: `Search ${ALL.length} teleports`, 'aria-label': 'Search teleports' });
    search.value = S.query;
    ctx.header.append(search);
    const list = h('div', { class: 'list' });
    el.append(list);

    function draw() {
      const its = items();
      const label = S.query ? 'Results' : S.cat === 'fav' ? 'Favorites' : S.cat === 'recent' ? 'Recent' : CATEGORIES.find(c => c.id === S.cat).label;
      title.textContent = `${label} · ${its.length}`;
      list.textContent = '';
      if (!its.length) {
        list.append(h('div', { class: 'empty' },
          S.query ? 'No teleports match your search' : S.cat === 'fav' ? 'Click ☆ on a teleport to pin it here' : 'Teleports you use will show up here'));
      }
      const mixed = S.query || S.cat === 'fav' || S.cat === 'recent';
      for (const t of its) list.append(row(t, mixed));
    }

    function row(t, mixed) {
      const lock = lockReason(t);
      const sub = t.wild ? h('span', { class: 'tp-wild' }, `⚠ Wilderness level ${t.wild}`)
        : lock ? `🔒 ${reqText(t)}`
        : [mixed ? t.cat.label : '', t.npcs ? t.npcs.slice(0, 3).join(', ') : (t.tags || []).join(' · ')].filter(Boolean).join(' · ');
      const on = S.fav.has(t.id);
      const star = h('button', { type: 'button', class: `tp-star${on ? ' on' : ''}`, 'aria-label': on ? 'Remove favorite' : 'Add favorite', title: 'Favorite' }, on ? '★' : '☆');
      star.addEventListener('click', e => {
        e.stopPropagation();
        toggleFav(t);
        draw();
        refresh('tp-cats');
        if (S.sel === t) refresh('tp-detail');
      });
      const r = h('div', { class: `list-item tp-row${S.sel === t ? ' selected' : ''}${lock ? ' locked' : ''}`, tabindex: '0', 'data-id': t.id },
        h('span', { class: 'li-icon' }, t.cat.icon),
        h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, t.name), h('div', { class: 'li-sub' }, sub)),
        star);
      const pick = () => {
        if (S.sel === t) return;
        S.sel = t; S.confirm = false;
        list.querySelectorAll('.selected').forEach(x => x.classList.remove('selected'));
        r.classList.add('selected');
        refresh('tp-detail');
      };
      r.addEventListener('focus', pick);
      r.addEventListener('click', pick);
      r.addEventListener('dblclick', () => teleport(t));
      r.addEventListener('keydown', e => {
        if (e.key === 'Enter') teleport(t);
        else if (e.key === 'ArrowDown') { e.preventDefault(); r.nextElementSibling?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); (r.previousElementSibling || search).focus(); }
      });
      return r;
    }

    search.addEventListener('input', () => { S.query = search.value; draw(); refresh('tp-cats'); });
    search.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); list.querySelector('.tp-row')?.focus(); }
    });
    draw();
  });

  // --- Section: destination details ---
  GameMenu.registerSection('tp-detail', el => {
    const t = S.sel;
    if (!t) { el.append(emptyDetail()); return; }
    const lock = lockReason(t);
    const d = h('div', { class: 'detail tp-detail' });

    d.append(mapPreview(t), h('h3', {}, t.name));
    d.append(h('div', { class: 'tp-tags' }, h('span', { class: 'tag' }, t.cat.label), ...(t.tags || []).map(x => h('span', { class: 'tag' }, x))));

    const bar = h('div', { class: 'tp-actions' });
    if (S.confirm) {
      const yes = h('button', { type: 'button', class: 'btn danger' }, 'Teleport anyway');
      const no = h('button', { type: 'button', class: 'btn' }, 'Cancel');
      yes.addEventListener('click', () => teleport(t, true));
      no.addEventListener('click', () => { S.confirm = false; refresh('tp-detail'); });
      bar.append(h('div', { class: 'tp-confirm' },
        h('strong', {}, `Teleport to Wilderness level ${t.wild}?`),
        h('span', {}, 'Other players can attack you there, and you can lose your items if you die.'),
        h('div', { class: 'tp-actions' }, yes, no)));
      requestAnimationFrame(() => no.focus());
    } else {
      const go = h('button', { type: 'button', class: 'btn tp-go' }, lock ? '🔒 Locked' : 'Teleport');
      go.disabled = !!lock;
      go.addEventListener('click', () => teleport(t));
      const fav = h('button', { type: 'button', class: 'btn' }, S.fav.has(t.id) ? '★ Favorited' : '☆ Favorite');
      fav.addEventListener('click', () => { toggleFav(t); refresh('tp-cats', 'tp-list', 'tp-detail'); });
      bar.append(go, fav);
      if (lock) bar.append(h('div', { class: 'tp-lock' }, lock));
    }
    d.append(bar);

    if (t.wild && !S.confirm) d.append(h('div', { class: 'tp-warn' }, `⚠ Wilderness level ${t.wild}: dangerous PvP area.`));
    d.append(h('p', {}, t.desc));

    const kv = (k, v, cls) => h('div', { class: 'kv-row' }, h('span', {}, k), h('span', { class: `v ${cls || ''}` }, v));
    d.append(h('div', { class: 'tp-kv' },
      kv('Requirement', reqText(t), t.req ? (lock ? 'bad' : 'good') : ''),
      kv('Area', t.wild ? `Wilderness ${t.wild}` : 'Safe', t.wild ? 'bad' : 'good'),
      kv('Coordinates', `${t.x}, ${t.y}`)));

    if (t.npcs) {
      d.append(h('div', { class: 'tp-h' }, t.cat.id === 'skilling' ? 'Resources' : 'Found here'),
        h('div', { class: 'tp-chips' }, ...t.npcs.map(n => h('span', { class: 'tag' }, n))));
    }
    el.append(d);
  });

  function emptyDetail() {
    const d = h('div', { class: 'tp-empty' },
      h('div', { class: 'tp-empty-icon' }, '🌀'),
      h('h3', {}, 'Choose a destination'),
      h('p', {}, 'Pick a category, then a destination. Double-click or press Enter to teleport straight away.'));
    const quick = h('div', { class: 'tp-actions' });
    const home = h('button', { type: 'button', class: 'btn tp-go' }, '🏠 Home teleport');
    home.addEventListener('click', () => teleport(ALL[0]));
    quick.append(home);
    if (S.last) {
      const prev = h('button', { type: 'button', class: 'btn' }, `↩ ${S.last.name}`);
      prev.addEventListener('click', () => teleport(S.last));
      quick.append(prev);
    }
    d.append(quick, h('div', { class: 'tp-player' },
      h('span', {}, `Combat ${PLAYER.combat}`), h('span', {}, `${RANKS[PLAYER.donator]} donator`)));
    return d;
  }

  // Small procedural map so each destination has its own picture.
  function mapPreview(t) {
    const r = rng(t.id), hue = t.cat.hue;
    let s = `<rect width="300" height="150" fill="hsl(${hue} 28% 15%)"/>`;
    for (let i = 0; i < 10; i++) {
      s += `<ellipse cx="${(r() * 300).toFixed(1)}" cy="${(r() * 150).toFixed(1)}" rx="${(20 + r() * 60).toFixed(1)}" ry="${(12 + r() * 34).toFixed(1)}" fill="hsl(${(hue + r() * 50 - 25).toFixed(0)} ${(25 + r() * 25).toFixed(0)}% ${(18 + r() * 14).toFixed(0)}%)"/>`;
    }
    s += `<path d="M-10 ${(r() * 150).toFixed(1)} Q 150 ${(r() * 150).toFixed(1)} 310 ${(r() * 150).toFixed(1)}" stroke="hsl(205 55% 45%)" stroke-width="6" fill="none" opacity=".7"/>`;
    if (t.wild) s += `<rect width="300" height="150" fill="none" stroke="#e5534b" stroke-width="6" stroke-dasharray="10 6"/>`;
    s += `<circle cx="150" cy="75" r="14" fill="none" stroke="#f0b429" stroke-width="2" class="tp-pulse"/><circle cx="150" cy="75" r="5" fill="#f0b429"/>`;
    const wrap = h('div', { class: 'tp-map' });
    wrap.innerHTML = `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map preview">${s}</svg>`;
    wrap.append(h('span', { class: 'coords' }, `${t.x}, ${t.y}`));
    return wrap;
  }

  function rng(seed) {
    let x = 7;
    for (const c of seed) x = (x * 31 + c.charCodeAt(0)) | 0;
    return () => ((x = (x * 1103515245 + 12345) | 0) >>> 16 & 0x7fff) / 0x7fff;
  }

  // --- Public API ---
  const tab = {
    id: 'teleports', label: 'Teleports', icon: '🌀', layout: 'tp',
    sections: [
      { id: 'tp-cats', title: 'Categories', type: 'tp-categories' },
      { id: 'tp-list', title: 'Destinations', type: 'tp-list' },
      { id: 'tp-detail', title: 'Destination', type: 'tp-detail' },
    ],
  };

  function attach(menu) {
    S.menu = menu;
    window.addEventListener('keydown', e => {
      if (menu.isOpen || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 't' || e.key === 'T') { e.preventDefault(); openTeleports(); }
    });
  }
  function openTeleports() { S.menu.selectTab('teleports'); S.menu.open(); }

  window.Teleports = { tab, attach, open: openTeleports, teleport: id => teleport(byId[id], true), player: PLAYER, categories: CATEGORIES };
})();

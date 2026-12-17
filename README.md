# Game Menu Overlay

A pop-out menu for a game, with tabs. Each tab is split into sections, and each section scrolls on its own. It's plain HTML/CSS/JS with no build step.

Open `index.html` in a browser. Press **Esc** or **Tab** to open or close the menu, **T** to go straight to teleports, and **Q**/**E** to switch tabs.

## Files

| File | Purpose |
|---|---|
| `menu.js` | The menu engine (`GameMenu` class + section renderers) |
| `menu.css` | Styling, pop-out animation, scroll areas, layouts |
| `menu-config.js` | **Your content**: tabs, sections, data |
| `teleports.js` / `teleports.css` | RSPS-style teleport interface (Teleports tab) |
| `demo-game.js` | Stand-in game loop showing how to pause on open |

## Adding a tab

```js
{
  id: 'map', label: 'Map', icon: '🗺️', layout: 'sidebar',
  sections: [
    { id: 'regions', title: 'Regions', type: 'list', target: 'region-info', items: [...] },
    { id: 'region-info', title: 'Region', type: 'detail' },
  ],
}
```

**Layouts:** `columns-2`, `columns-3`, `sidebar` (narrow + wide), `sidebar-3` (narrow + wide + medium).
Add `span: 2` to a section to make it two rows tall.

**Section types:** `grid` (item slots), `list`, `detail`, `stats` (bars), `settings` (toggle/range/select/button), `html`.
A `grid` or `list` with `target: '<sectionId>'` sends the picked item to that `detail` section.

## Custom section types

```js
GameMenu.registerSection('crafting', (el, section, ctx) => {
  el.append(/* any DOM you like */);
});
```

## API

```js
menu.open(); menu.close(); menu.toggle();
menu.selectTab('settings');
menu.refreshSection('inventory', 'bag');   // after changing its data
menu.on('open' | 'close' | 'tabchange' | 'select' | 'setting', fn);
```

## Teleport interface

The Teleports tab has three panels:

- **Categories:** Favorites, Recent, then Cities, Training, Skilling, Minigames, Bosses, Dungeons, Wilderness and Donator.
- **Destinations:** the selected category's list, with a search box that searches every teleport. Click ☆ to favorite one.
- **Details:** map preview, requirements, monsters or resources found there, and the **Teleport** button.

Rules:

- Destinations the player doesn't meet the requirements for are locked (combat level, skill level or donator rank).
- Wilderness destinations ask for confirmation before teleporting.
- Favorites and the last 10 teleports are saved in the browser.
- Double-click a destination or press **Enter** on it to teleport straight away.

Edit `CATEGORIES` and `PLAYER` at the top of `teleports.js` to use your server's own locations and the real player's stats. Each destination looks like:

```js
T('Frost Wyrm Nest', 'Bring fire spells.', {
  tags: ['Lv 60–80'], npcs: ['Frost wyrm'],
  req: { combat: 60 },          // or { skill: ['Mining', 75] } or { rank: 2 }
  wild: 0,                      // wilderness level, 0 = safe
})
```

Your game moves the player when the menu fires the `teleport` event:

```js
menu.on('teleport', dest => player.moveTo(dest.x, dest.y));   // dest.id, dest.name, dest.cat, dest.wild ...
Teleports.open();                         // open the menu on the Teleports tab
Teleports.teleport('cities-thornwick');   // teleport from code, e.g. a home-teleport hotkey
```

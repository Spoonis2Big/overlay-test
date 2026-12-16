# Game Menu Overlay

A pop-out menu for a game, with tabs. Each tab is split into sections, and each section scrolls on its own. It's plain HTML/CSS/JS with no build step.

Open `index.html` in a browser. Press **Esc** or **Tab** to open or close the menu, and **Q**/**E** to switch tabs.

## Files

| File | Purpose |
|---|---|
| `menu.js` | The menu engine (`GameMenu` class + section renderers) |
| `menu.css` | Styling, pop-out animation, scroll areas, layouts |
| `menu-config.js` | **Your content**: tabs, sections, data |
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

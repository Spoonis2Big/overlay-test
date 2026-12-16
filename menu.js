/**
 * GameMenu — a data-driven pop-out menu overlay.
 *
 *   const menu = new GameMenu(document.getElementById('menu-root'), config);
 *   menu.open(); menu.close(); menu.toggle(); menu.selectTab('settings');
 *
 * Config shape:
 *   {
 *     title: 'Menu',
 *     tabs: [
 *       { id, label, icon, layout: 'columns-2' | 'columns-3' | 'sidebar' | 'sidebar-3',
 *         sections: [ { id, title, type, ...typeSpecificData } ] }
 *     ]
 *   }
 *
 * Built-in section types: 'grid', 'list', 'detail', 'stats', 'settings', 'html'.
 * Register more with GameMenu.registerSection(type, renderFn).
 */
(function () {
  const renderers = {};

  class GameMenu {
    static registerSection(type, fn) { renderers[type] = fn; }

    constructor(root, config) {
      this.root = root;
      this.config = config;
      this.isOpen = false;
      this.activeTab = null;
      this.listeners = {};
      this.sectionEls = {};   // "tabId/sectionId" -> section element
      this._build();
      this._bindKeys();
      this.selectTab(config.tabs[0].id);
    }

    /* ---------- events ---------- */
    on(evt, fn) { (this.listeners[evt] ||= []).push(fn); return this; }
    emit(evt, data) { (this.listeners[evt] || []).forEach(fn => fn(data)); }

    /* ---------- open / close ---------- */
    open() {
      if (this.isOpen) return;
      this.isOpen = true;
      this._lastFocus = document.activeElement;
      this.overlay.classList.add('open');
      this.overlay.setAttribute('aria-hidden', 'false');
      this.tabButtons[this.activeTab]?.focus({ preventScroll: true });
      this.emit('open');
    }
    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.overlay.classList.remove('open');
      this.overlay.setAttribute('aria-hidden', 'true');
      this._lastFocus?.focus?.();
      this.emit('close');
    }
    toggle() { this.isOpen ? this.close() : this.open(); }

    /* ---------- tabs ---------- */
    selectTab(id) {
      if (!this.panels[id]) return;
      for (const [tid, panel] of Object.entries(this.panels)) {
        const on = tid === id;
        panel.classList.toggle('active', on);
        panel.toggleAttribute('inert', !on);
        this.tabButtons[tid].setAttribute('aria-selected', on);
        this.tabButtons[tid].tabIndex = on ? 0 : -1;
      }
      this.activeTab = id;
      this.tabButtons[id].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      requestAnimationFrame(() => this.panels[id].querySelectorAll('.section-scroll').forEach(updateFade));
      this.emit('tabchange', id);
    }
    nextTab(dir = 1) {
      const ids = this.config.tabs.map(t => t.id);
      const i = ids.indexOf(this.activeTab);
      this.selectTab(ids[(i + dir + ids.length) % ids.length]);
    }

    /** Re-render one section after its data changed. */
    refreshSection(tabId, sectionId) {
      const tab = this.config.tabs.find(t => t.id === tabId);
      const sec = tab?.sections.find(s => s.id === sectionId);
      const el = this.sectionEls[`${tabId}/${sectionId}`];
      if (!sec || !el) return;
      const scroll = el.querySelector('.section-scroll');
      const top = scroll.scrollTop;
      el.replaceWith(this._buildSection(tab, sec));
      const fresh = this.sectionEls[`${tabId}/${sectionId}`].querySelector('.section-scroll');
      fresh.scrollTop = top;
      updateFade(fresh);
    }

    /** Find a section's config so other sections can talk to it. */
    getSection(tabId, sectionId) {
      return this.config.tabs.find(t => t.id === tabId)?.sections.find(s => s.id === sectionId);
    }

    /* ---------- DOM building ---------- */
    _build() {
      const c = this.config;
      this.overlay = h('div', { class: 'menu-overlay', 'aria-hidden': 'true' });
      const win = h('div', { class: 'menu-window', role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title || 'Menu' });

      // Header with tabs
      const header = h('div', { class: 'menu-header' });
      header.append(h('div', { class: 'menu-title' }, c.title || 'Menu'));
      header.append(h('span', { class: 'menu-tab-hint' }, h('kbd', {}, 'Q')));
      const tabs = h('div', { class: 'menu-tabs', role: 'tablist' });
      this.tabButtons = {};
      for (const t of c.tabs) {
        const b = h('button', { class: 'menu-tab', role: 'tab', id: `tab-${t.id}`, 'aria-controls': `panel-${t.id}` },
          t.icon ? h('span', { class: 'icon' }, t.icon) : '', t.label);
        b.addEventListener('click', () => this.selectTab(t.id));
        this.tabButtons[t.id] = b;
        tabs.append(b);
      }
      header.append(tabs, h('span', { class: 'menu-tab-hint' }, h('kbd', {}, 'E')), h('div', { style: 'flex:1' }));
      const closeBtn = h('button', { class: 'menu-close', 'aria-label': 'Close menu' }, '✕');
      closeBtn.addEventListener('click', () => this.close());
      header.append(closeBtn);

      // Body: one panel per tab
      const body = h('div', { class: 'menu-body' });
      this.panels = {};
      for (const t of c.tabs) {
        const panel = h('div', { class: `tab-panel layout-${t.layout || 'columns-2'}`, role: 'tabpanel', id: `panel-${t.id}`, 'aria-labelledby': `tab-${t.id}` });
        for (const s of t.sections) panel.append(this._buildSection(t, s));
        this.panels[t.id] = panel;
        body.append(panel);
      }

      const footer = h('div', { class: 'menu-footer' },
        h('span', {}, h('kbd', {}, 'Q'), ' / ', h('kbd', {}, 'E'), ' switch tab'),
        h('span', {}, h('kbd', {}, 'Wheel'), ' scroll section'),
        h('span', {}, h('kbd', {}, 'Esc'), ' close'));

      win.append(header, body, footer);
      this.overlay.append(win);
      // Click outside the window closes
      this.overlay.addEventListener('mousedown', e => { if (e.target === this.overlay) this.close(); });
      this.root.append(this.overlay);
    }

    _buildSection(tab, s) {
      const el = h('section', { class: 'menu-section', style: s.span ? `grid-row: span ${s.span}` : '' });
      const header = h('div', { class: 'section-header' }, h('span', {}, s.title || ''));
      const scroll = h('div', { class: 'section-scroll', tabindex: '0' });
      const ctx = { menu: this, tab, section: s, header };
      const render = renderers[s.type];
      if (render) render(scroll, s, ctx);
      else scroll.append(h('div', { class: 'empty' }, `Unknown section type "${s.type}"`));
      scroll.addEventListener('scroll', () => updateFade(scroll), { passive: true });
      el.append(header, scroll);
      this.sectionEls[`${tab.id}/${s.id}`] = el;
      return el;
    }

    _bindKeys() {
      const openKeys = this.config.openKeys || ['Escape', 'Tab'];
      window.addEventListener('keydown', e => {
        // Don't hijack typing in inputs
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.key !== 'Escape') return;

        if (!this.isOpen) {
          if (openKeys.includes(e.key)) { e.preventDefault(); this.open(); }
          return;
        }
        switch (e.key) {
          case 'Escape': case 'Tab': e.preventDefault(); this.close(); break;
          case 'q': case 'Q': case 'PageUp':   e.preventDefault(); this.nextTab(-1); break;
          case 'e': case 'E': case 'PageDown': e.preventDefault(); this.nextTab(1); break;
          case 'ArrowLeft': case 'ArrowRight':
            if (e.target.getAttribute('role') === 'tab') { e.preventDefault(); this.nextTab(e.key === 'ArrowLeft' ? -1 : 1); this.tabButtons[this.activeTab].focus(); }
            break;
        }
      });
    }
  }

  /* ---------- helpers ---------- */
  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== '' && v != null) el.setAttribute(k, v);
    for (const c of children.flat()) if (c !== '' && c != null) el.append(c instanceof Node ? c : document.createTextNode(c));
    return el;
  }
  function updateFade(el) {
    el.classList.toggle('fade-top', el.scrollTop > 2);
    el.classList.toggle('fade-bottom', el.scrollTop + el.clientHeight < el.scrollHeight - 2);
  }
  function setCount(ctx, n) {
    ctx.header.append(h('span', { class: 'section-count' }, String(n)));
  }
  function selectable(container, selector, onPick) {
    container.addEventListener('click', e => {
      const t = e.target.closest(selector);
      if (!t) return;
      container.querySelectorAll('.selected').forEach(x => x.classList.remove('selected'));
      t.classList.add('selected');
      onPick(t);
    });
  }

  /* ---------- built-in section renderers ---------- */

  // Grid of item slots. data: items:[{id,name,icon,qty,rarity,...}], target:'sectionId' (detail to update)
  GameMenu.registerSection('grid', (el, s, ctx) => {
    setCount(ctx, `${s.items.length}${s.capacity ? ' / ' + s.capacity : ''}`);
    const grid = h('div', { class: 'item-grid' });
    s.items.forEach((it, i) => {
      grid.append(h('div', { class: `item-slot rarity-${it.rarity || 'common'}`, title: it.name, 'data-i': i },
        it.icon, it.qty > 1 ? h('span', { class: 'qty' }, it.qty) : ''));
    });
    for (let i = s.items.length; i < (s.capacity || 0); i++) grid.append(h('div', { class: 'item-slot', style: 'opacity:.35;cursor:default' }));
    selectable(grid, '.item-slot[data-i]', t => ctx.menu._pick(ctx, s.items[+t.dataset.i]));
    el.append(grid);
  });

  // Vertical list. data: items:[{id,title,sub,icon,right}], target
  GameMenu.registerSection('list', (el, s, ctx) => {
    setCount(ctx, s.items.length);
    const list = h('div', { class: 'list' });
    s.items.forEach((it, i) => {
      list.append(h('div', { class: 'list-item', 'data-i': i },
        it.icon ? h('span', { class: 'li-icon' }, it.icon) : '',
        h('div', { class: 'li-main' }, h('div', { class: 'li-title' }, it.title), it.sub ? h('div', { class: 'li-sub' }, it.sub) : ''),
        it.right ? h('span', { class: 'li-right' }, it.right) : ''));
    });
    selectable(list, '.list-item', t => ctx.menu._pick(ctx, s.items[+t.dataset.i]));
    el.append(list);
  });

  // Detail view, filled when something is picked in a grid/list that targets it.
  GameMenu.registerSection('detail', (el, s) => {
    const it = s.item;
    if (!it) { el.append(h('div', { class: 'empty' }, s.placeholder || 'Select something to see details')); return; }
    const d = h('div', { class: 'detail' });
    if (it.icon) d.append(h('div', { class: 'detail-icon' }, it.icon));
    d.append(h('h3', {}, it.name || it.title));
    (it.tags || []).forEach(t => d.append(h('span', { class: 'tag' }, t)));
    if (it.description) d.append(h('p', {}, it.description));
    if (it.stats) {
      const st = h('div', { class: 'stats' });
      for (const [k, v] of Object.entries(it.stats)) st.append(h('div', { class: 'kv-row' }, h('span', {}, k), h('span', { class: 'v' }, v)));
      d.append(st);
    }
    (it.actions || []).forEach(a => {
      const b = h('button', { class: 'btn', style: 'margin:12px 8px 0 0' }, a.label);
      b.addEventListener('click', () => a.onClick?.(it));
      d.append(b);
    });
    el.append(d);
  });

  // Stat bars. data: stats:[{label,value,max}]
  GameMenu.registerSection('stats', (el, s) => {
    const st = h('div', { class: 'stats' });
    for (const r of s.stats) {
      const pct = Math.max(0, Math.min(100, (r.value / (r.max || 100)) * 100));
      st.append(h('div', { class: 'stat-row' },
        h('span', {}, r.label),
        h('div', { class: 'stat-bar' }, h('span', { style: `width:${pct}%;${r.color ? 'background:' + r.color : ''}` })),
        h('span', { class: 'v' }, r.value)));
    }
    el.append(st);
  });

  // Settings controls. data: settings:[{key,label,hint,kind:'toggle'|'range'|'select'|'button', ...}], onChange(key,value)
  GameMenu.registerSection('settings', (el, s, ctx) => {
    const wrap = h('div', { class: 'settings' });
    const change = (key, val) => { s.values ||= {}; s.values[key] = val; s.onChange?.(key, val); ctx.menu.emit('setting', { key, value: val }); };
    for (const o of s.settings) {
      const val = s.values?.[o.key] ?? o.default;
      let control;
      if (o.kind === 'toggle') {
        const input = h('input', { type: 'checkbox' }); input.checked = !!val;
        input.addEventListener('change', () => change(o.key, input.checked));
        control = h('label', { class: 'toggle' }, input, h('span'));
      } else if (o.kind === 'range') {
        const input = h('input', { type: 'range', min: o.min ?? 0, max: o.max ?? 100, step: o.step ?? 1, value: val });
        const out = h('span', { class: 'range-val' }, val);
        input.addEventListener('input', () => { out.textContent = input.value; change(o.key, +input.value); });
        control = h('div', { class: 'range-wrap' }, input, out);
      } else if (o.kind === 'select') {
        control = h('select', {}, ...o.options.map(opt => { const op = h('option', { value: opt }, opt); if (opt === val) op.selected = true; return op; }));
        control.addEventListener('change', () => change(o.key, control.value));
      } else if (o.kind === 'button') {
        control = h('button', { class: 'btn' }, o.buttonLabel || o.label);
        control.addEventListener('click', () => change(o.key, true));
      }
      wrap.append(h('div', { class: 'setting' },
        h('div', { class: 's-label' }, o.label, o.hint ? h('small', {}, o.hint) : ''), control));
    }
    el.append(wrap);
  });

  // Free-form HTML (string or function returning a Node)
  GameMenu.registerSection('html', (el, s, ctx) => {
    if (typeof s.html === 'function') el.append(s.html(ctx));
    else el.innerHTML = s.html;
  });

  // Picking an item in a grid/list pushes it into the target detail section.
  GameMenu.prototype._pick = function (ctx, item) {
    ctx.menu.emit('select', { tab: ctx.tab.id, section: ctx.section.id, item });
    if (!ctx.section.target) return;
    const target = this.getSection(ctx.tab.id, ctx.section.target);
    if (target) { target.item = item; this.refreshSection(ctx.tab.id, ctx.section.target); }
  };

  GameMenu.h = h;
  window.GameMenu = GameMenu;
})();

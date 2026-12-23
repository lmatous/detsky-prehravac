// Rodičovský pohled v prohlížeči: PIN velkými tlačítky a úpravy katalogu (přidat odkaz, dlaždice, kategorie).
// Logika je v parent.js (čisté funkce s testy); tady jen kreslení a události. Stav katalogu drží app.js.
import {
  PIN_LENGTH, PIN_KEY, UNLOCK_KEY, UNLOCK_MS, loadPinRecord, makePinRecord, checkPin, randomSalt, stillUnlocked,
  detectLink, fetchMeta, addLink, setHidden, setStop, removeItem, addCategory, renameCategory, setCategoryImage,
  moveCategory, removeCategory, setDaily, setEvening,
} from './parent.js';
import { isHeard, isStory, heardItems, unhear, visibleItems } from './heard.js';
import { SOURCE_NAMES } from './trial.js';
import { STOP_END, STOP_MINUTES, stopLabel, stopFromChoice, DAILY_MINUTES, eveningOf, EVENING_DEFAULT } from './timer.js';
import { planOf, stepStop, summaryText, addToPlan, removeStep, moveStep, setStepStop, clearPlan } from './plan.js';

const $ = (id) => document.getElementById(id);
const LAST_CAT_KEY = 'dp.parent.category';
// Kresby, které jde dát kategorii (bez cizích obrázků); vlastní obrázek = adresa https.
const CAT_ICONS = [
  ['cat-stories', 'kniha s měsícem'], ['cat-videos', 'televize'], ['cat-music', 'kytara'], ['moon', 'měsíc'],
  ['star', 'hvězda'], ['fish', 'rybka'], ['note', 'nota'], ['notes', 'noty'], ['radio', 'rádio'],
];

const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  Object.assign(e, props);
  for (const k of kids) if (k != null) e.append(k);
  return e;
};
// Výběr zarážky: bez zarážky, dohrát a konec, N minut (jiný počet minut z katalogu zůstane ve výběru).
export function stopSelect(value, onPick, { none = true } = {}) {
  const pick = el('select', { className: 'stop' });
  pick.setAttribute('aria-label', 'Zarážka');
  const choices = [...(none ? [null] : []), STOP_END, ...STOP_MINUTES];
  if (Number.isInteger(value) && !STOP_MINUTES.includes(value)) choices.push(value);
  for (const c of choices) pick.append(el('option', { value: c === null ? '' : String(c), textContent: stopLabel(c), selected: c === (value ?? null) }));
  pick.addEventListener('change', () => onPick(stopFromChoice(pick.value)));
  return pick;
}

const btn = (text, onClick, cls = '') => {
  const b = el('button', { type: 'button', textContent: text, className: cls });
  b.addEventListener('click', onClick);
  return b;
};

// deps: { store, picture(image) → html, getCatalog(), getCategory(), setCatalog(next), getHeard(), setHeard(next),
//         startPlan(), notice(text), onUnlock(), renderDay(), addDayTime(minutes), renderTheme() }
export function createParentUi(deps) {
  const { store, picture } = deps;
  let entered = '';
  let firstPin = null; // při nastavování: první zadání, čeká na zopakování
  let pending = null; // { link, meta } rozpracovaný odkaz
  let addCategoryId = null;
  let addKind = 'music';

  // --- PIN ---
  function pinMode() {
    return loadPinRecord(store) ? 'check' : firstPin ? 'repeat' : 'set';
  }
  function renderPin() {
    $('pin-title').textContent = { check: 'Zadej PIN', set: `Nastav PIN (${PIN_LENGTH} číslice)`, repeat: 'Zopakuj PIN' }[pinMode()];
    const dots = $('pin-dots');
    dots.textContent = '';
    for (let i = 0; i < PIN_LENGTH; i += 1) dots.append(el('span', { className: i < entered.length ? 'full' : '' }));
  }
  function wrong() {
    const p = $('pin');
    p.classList.remove('wrong');
    void p.offsetWidth;
    p.classList.add('wrong');
  }
  async function pinComplete() {
    const pin = entered;
    entered = '';
    const mode = pinMode();
    if (mode === 'set') { firstPin = pin; renderPin(); return; }
    if (mode === 'repeat') {
      if (pin !== firstPin) { firstPin = null; wrong(); renderPin(); return; }
      store.setItem(PIN_KEY, JSON.stringify(await makePinRecord(pin, randomSalt())));
      firstPin = null;
      unlock();
      return;
    }
    if (await checkPin(loadPinRecord(store), pin)) unlock();
    else { wrong(); renderPin(); }
  }
  function press(d) {
    if (d === 'del') entered = entered.slice(0, -1);
    else if (entered.length < PIN_LENGTH) entered += d;
    renderPin();
    if (entered.length === PIN_LENGTH) pinComplete();
  }
  function setupPin() {
    const pad = $('pin-pad');
    for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']) {
      if (d === 'ok') { pad.append(el('span')); continue; }
      pad.append(btn(d === 'del' ? '⌫' : d, () => press(d)));
    }
    document.addEventListener('keydown', (e) => {
      if ($('parent').hidden || $('pin').hidden) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
    });
  }

  function unlock() {
    store.setItem(UNLOCK_KEY, String(Date.now() + UNLOCK_MS));
    $('pin').hidden = true;
    $('parent-body').hidden = false;
    render();
    deps.onUnlock();
  }

  // Otevře rodičovský pohled: odemčený (do 10 minut od PINu) rovnou, jinak PIN.
  function open() {
    $('parent').hidden = false;
    entered = '';
    firstPin = null;
    if (stillUnlocked(store.getItem(UNLOCK_KEY))) { unlock(); return; }
    $('pin').hidden = false;
    $('parent-body').hidden = true;
    renderPin();
  }
  function close() {
    store.removeItem(UNLOCK_KEY);
    $('parent').hidden = true;
  }

  // --- Přidat odkaz ---
  async function onUrl() {
    const text = $('add-url').value;
    const link = detectLink(text);
    const msg = $('add-msg');
    if (!text.trim()) { pending = null; $('add-form').hidden = true; msg.hidden = true; return; }
    if (!link.ok) { pending = null; $('add-form').hidden = true; msg.textContent = link.error; msg.hidden = false; return; }
    if (pending && pending.link.url === link.url && pending.link.feed === link.feed) return;
    pending = { link, meta: null };
    addKind = link.kind;
    msg.textContent = `${SOURCE_NAMES[link.source]}${link.feed ? ' (podcast)' : ''} – dotahuji název a obrázek…`;
    msg.hidden = false;
    $('add-title').value = '';
    renderAdd();
    $('add-form').hidden = false;
    const meta = await fetchMeta(link, (u, o) => fetch(u, o));
    if (!pending || pending.link !== link) return; // mezitím jiný odkaz
    pending.meta = meta;
    if (!$('add-title').value) $('add-title').value = meta.title;
    msg.textContent = meta.fetched
      ? `${SOURCE_NAMES[link.source]}${link.feed ? ' (podcast)' : ''}: vyber kategorii a ťukni Přidat dlaždici.`
      : 'Název a obrázek se nepodařilo dotáhnout: napiš název, obrázek bude zástupný (jde změnit později).';
    renderAdd();
    if (!$('add-title').value) $('add-title').focus();
  }

  function renderAdd() {
    const catalog = deps.getCatalog();
    if (!catalog.categories.some((c) => c.id === addCategoryId)) {
      const last = store.getItem(LAST_CAT_KEY);
      addCategoryId = catalog.categories.some((c) => c.id === last) ? last : deps.getCategory();
    }
    const art = $('add-art');
    const image = pending && pending.meta ? pending.meta.image : null;
    art.innerHTML = image ? picture(image) : '';
    const box = $('add-cats');
    box.textContent = '';
    for (const c of catalog.categories) {
      const b = btn('', () => { addCategoryId = c.id; renderAdd(); }, `catpick${c.id === addCategoryId ? ' on' : ''}`);
      const m = el('span', { className: 'mini' });
      m.style.setProperty('--tile', c.color || '#ffa726');
      m.innerHTML = picture(c.image);
      b.append(m, c.title || c.id);
      box.append(b);
    }
    for (const k of document.querySelectorAll('.add .kind')) k.classList.toggle('on', k.dataset.kind === addKind);
    $('add-go').disabled = !pending || !addCategoryId;
  }

  function addNow() {
    if (!pending) return;
    const meta = pending.meta || { title: '', image: null, note: '' };
    const r = addLink(deps.getCatalog(), pending.link, meta, { category: addCategoryId, kind: addKind, title: $('add-title').value });
    if (!r.ok) { deps.notice(r.errors.join('; ')); return; }
    store.setItem(LAST_CAT_KEY, addCategoryId);
    deps.setCatalog(r.catalog);
    deps.notice(`Přidáno: ${r.item.title}. Ulož změny, ať je vidí i tablet.`);
    pending = null;
    $('add-url').value = '';
    $('add-form').hidden = true;
    $('add-msg').hidden = true;
    $('add-url').focus();
  }

  function setupAdd() {
    const url = $('add-url');
    url.addEventListener('input', onUrl);
    url.addEventListener('paste', () => setTimeout(onUrl, 0));
    url.addEventListener('keydown', (e) => { if (e.key === 'Enter' && pending) addNow(); });
    $('add-title').addEventListener('keydown', (e) => { if (e.key === 'Enter') addNow(); });
    for (const k of document.querySelectorAll('.add .kind')) k.addEventListener('click', () => { addKind = k.dataset.kind; renderAdd(); });
    $('add-go').addEventListener('click', addNow);
  }

  // --- Dlaždice: skrýt, vrátit, smazat ---
  function apply(r) {
    if (!r.ok) { deps.notice(r.errors.join('; ')); return; }
    deps.setCatalog(r.catalog);
  }

  function renderItems() {
    const catalog = deps.getCatalog();
    const heard = deps.getHeard();
    const box = $('ed-items');
    box.textContent = '';
    // Slyšené příběhy (na tomto zařízení): dítě je nevidí, dokud je rodič nevrátí.
    const heardNow = heardItems(catalog, heard);
    $('heard-line').hidden = !heardNow.length;
    $('heard-count').textContent = heardNow.length === 1 ? '1 slyšený příběh' : `${heardNow.length} slyšené příběhy`;
    for (const c of catalog.categories) {
      const items = catalog.items.filter((i) => i.category === c.id);
      const m = el('span', { className: 'mini' });
      m.style.setProperty('--tile', c.color || '#ffa726');
      m.innerHTML = picture(c.image);
      const shown = visibleItems(catalog, c.id, heard).length;
      const group = el('div', { className: 'ed-group' }, el('h3', {}, m, `${c.title || c.id} · ${shown} z ${items.length} vidí dítě`));
      for (const it of items) {
        const pic = el('span', { className: 'mini' });
        pic.style.setProperty('--tile', it.color || '#ffa726');
        pic.innerHTML = picture(it.image);
        const wasHeard = !it.hidden && isStory(it) && isHeard(heard, it.id);
        const row = el('div', { className: `ed-row${it.hidden || wasHeard ? ' off' : ''}` },
          pic,
          el('span', { className: 'name', textContent: it.title || it.id }),
          el('span', { className: 'tag', textContent: `${SOURCE_NAMES[it.source]} · ${it.kind === 'story' ? 'příběh' : 'hudba'}${it.hidden ? ' · skrytá' : wasHeard ? ' · slyšená' : ''}` }),
          stopSelect(it.stop, (stop) => apply(setStop(deps.getCatalog(), it.id, stop))),
          wasHeard
            ? btn('Vrátit dítěti', () => deps.setHeard(unhear(deps.getHeard(), it.id)))
            : btn(it.hidden ? 'Vrátit' : 'Skrýt', () => {
              apply(setHidden(deps.getCatalog(), it.id, !it.hidden));
              if (it.hidden) deps.setHeard(unhear(deps.getHeard(), it.id));
            }),
          wasHeard ? btn('Skrýt napořád', () => {
            apply(setHidden(deps.getCatalog(), it.id, true));
            deps.setHeard(unhear(deps.getHeard(), it.id));
          }) : null,
          btn('Smazat', () => {
            if (confirm(`Smazat „${it.title || it.id}“ z katalogu?`)) apply(removeItem(deps.getCatalog(), it.id));
          }));
        group.append(row);
      }
      box.append(group);
    }
    if (!catalog.categories.length) box.append(el('p', { className: 'hint', textContent: 'Nejdřív přidej kategorii.' }));
  }

  // --- Plán dne: dlaždice v pořadí, u každé zarážka ---
  function renderPlan() {
    const catalog = deps.getCatalog();
    const items = new Map(catalog.items.map((it) => [it.id, it]));
    const plan = planOf(catalog);
    const box = $('plan-steps');
    box.textContent = '';
    plan.forEach((step, i) => {
      const it = items.get(step.item);
      const pic = el('span', { className: 'mini' });
      pic.style.setProperty('--tile', it.color || '#ffa726');
      pic.innerHTML = picture(it.image);
      const up = btn('↑', () => apply(moveStep(deps.getCatalog(), i, -1)));
      up.disabled = i === 0;
      up.setAttribute('aria-label', 'Dřív');
      const down = btn('↓', () => apply(moveStep(deps.getCatalog(), i, 1)));
      down.disabled = i === plan.length - 1;
      down.setAttribute('aria-label', 'Později');
      const out = btn('✕', () => apply(removeStep(deps.getCatalog(), i)));
      out.setAttribute('aria-label', 'Vyndat z plánu');
      box.append(el('div', { className: `ed-row${it.hidden ? ' off' : ''}` },
        el('span', { className: 'step', textContent: `${i + 1}.` }), pic,
        el('span', { className: 'name', textContent: it.title || it.id }),
        it.hidden ? el('span', { className: 'tag', textContent: 'skrytá – přeskočí se' }) : null,
        stopSelect(stepStop(step, it), (stop) => apply(setStepStop(deps.getCatalog(), i, stop)), { none: false }),
        up, down, out));
    });
    // Přidat: dlaždice po kategoriích, které v plánu ještě nejsou.
    const add = $('plan-add');
    add.textContent = '';
    add.append(el('option', { value: '', textContent: plan.length ? '+ přidat další…' : '+ přidat první dlaždici…' }));
    const inPlan = new Set(plan.map((s) => s.item));
    for (const c of catalog.categories) {
      const group = el('optgroup', { label: c.title || c.id });
      for (const it of catalog.items) {
        if (it.category === c.id && !it.hidden && !inPlan.has(it.id)) group.append(el('option', { value: it.id, textContent: it.title || it.id }));
      }
      if (group.children.length) add.append(group);
    }
    $('plan-start').disabled = !plan.length;
    $('plan-clear').disabled = !plan.length;
    $('plan-sum').textContent = summaryText(catalog);
  }

  function setupPlan() {
    $('plan-add').addEventListener('change', () => {
      const id = $('plan-add').value;
      if (id) apply(addToPlan(deps.getCatalog(), id));
    });
    $('plan-clear').addEventListener('click', () => {
      if (confirm('Vyprázdnit plán dne?')) apply(clearPlan(deps.getCatalog()));
    });
    $('plan-start').addEventListener('click', () => deps.startPlan());
  }

  // --- Kategorie: název, obrázek, pořadí, smazat prázdnou ---
  function renderCats() {
    const catalog = deps.getCatalog();
    const box = $('ed-cats');
    box.textContent = '';
    catalog.categories.forEach((c, i) => {
      const m = el('span', { className: 'mini' });
      m.style.setProperty('--tile', c.color || '#ffa726');
      m.innerHTML = picture(c.image);
      const title = el('input', { className: 'cat-title', value: c.title || '', placeholder: c.id, maxLength: 40 });
      title.setAttribute('aria-label', 'Název kategorie');
      title.addEventListener('change', () => apply(renameCategory(deps.getCatalog(), c.id, title.value)));
      const pick = el('select');
      pick.setAttribute('aria-label', 'Obrázek kategorie');
      const own = !c.image.startsWith('icon:');
      pick.append(el('option', { value: '', textContent: own ? 'vlastní obrázek' : 'kresba…', selected: own }));
      for (const [name, label] of CAT_ICONS) pick.append(el('option', { value: `icon:${name}`, textContent: label, selected: c.image === `icon:${name}` }));
      pick.addEventListener('change', () => { if (pick.value) apply(setCategoryImage(deps.getCatalog(), c.id, pick.value)); });
      const url = el('input', { className: 'cat-url', type: 'url', placeholder: 'nebo adresa obrázku https://…', value: own ? c.image : '' });
      url.setAttribute('aria-label', 'Adresa obrázku kategorie');
      url.addEventListener('change', () => { if (url.value.trim()) apply(setCategoryImage(deps.getCatalog(), c.id, url.value.trim())); });
      const up = btn('↑', () => apply(moveCategory(deps.getCatalog(), c.id, -1)));
      up.disabled = i === 0;
      up.setAttribute('aria-label', 'Posunout nahoru');
      const down = btn('↓', () => apply(moveCategory(deps.getCatalog(), c.id, 1)));
      down.disabled = i === catalog.categories.length - 1;
      down.setAttribute('aria-label', 'Posunout dolů');
      const del = btn('Smazat', () => apply(removeCategory(deps.getCatalog(), c.id)));
      del.disabled = catalog.items.some((it) => it.category === c.id);
      del.title = del.disabled ? 'V kategorii jsou dlaždice' : '';
      box.append(el('div', { className: 'ed-row' }, m, title, pick, url, up, down, del));
    });
  }

  function setupHeard() {
    $('heard-all').addEventListener('click', () => {
      deps.setHeard(unhear(deps.getHeard(), heardItems(deps.getCatalog(), deps.getHeard()).map((it) => it.id)));
      deps.notice('Slyšené příběhy jsou zpátky v nabídce.');
    });
  }

  function setupCats() {
    const add = () => {
      const r = addCategory(deps.getCatalog(), { title: $('cat-new').value, image: 'icon:star' });
      if (!r.ok) { deps.notice(r.errors.join('; ')); return; }
      $('cat-new').value = '';
      deps.setCatalog(r.catalog);
    };
    $('cat-add').addEventListener('click', add);
    $('cat-new').addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
  }

  // --- Čas: celkový čas na den (v katalogu); přidat čas dnes řeší app.js (jen toto zařízení) ---
  function renderTime() {
    const catalog = deps.getCatalog();
    const value = catalog.time && Number.isInteger(catalog.time.daily) ? catalog.time.daily : null;
    const pick = $('daily-pick');
    pick.textContent = '';
    const choices = [null, ...DAILY_MINUTES];
    if (value !== null && !DAILY_MINUTES.includes(value)) choices.push(value);
    for (const c of choices) {
      pick.append(el('option', { value: c === null ? '' : String(c), textContent: c === null ? 'bez limitu' : c % 60 ? `${c} min` : `${c / 60} h`, selected: c === value }));
    }
    $('evening-pick').value = eveningOf(catalog);
    deps.renderDay();
  }

  function setupTime() {
    $('daily-pick').addEventListener('change', () => {
      const v = $('daily-pick').value;
      apply(setDaily(deps.getCatalog(), v ? Number(v) : null));
    });
    $('evening-pick').addEventListener('change', () => {
      const v = $('evening-pick').value;
      apply(setEvening(deps.getCatalog(), v && v !== EVENING_DEFAULT ? v : null));
      deps.renderTheme();
    });
    $('day-plus10').addEventListener('click', () => deps.addDayTime(10));
    $('day-plus30').addEventListener('click', () => deps.addDayTime(30));
  }

  function render() {
    if ($('parent-body').hidden) return;
    renderAdd();
    renderTime();
    renderPlan();
    renderItems();
    renderCats();
  }

  setupPin();
  setupAdd();
  setupCats();
  setupHeard();
  setupPlan();
  setupTime();
  return { open, close, render };
}

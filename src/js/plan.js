// Plán dne (FR-12): rodič seřadí dlaždice, každá má zarážku; po zarážce (nebo dohrání) jedné naskočí další.
// Plán je v katalogu (pole plan: [{ item, stop }]), aby ho rodič připravil z počítače a tablet ho dostal s katalogem.
// Dítě ho najde vlevo jako první „kategorii“ (obrázek cesty). Čisté funkce bez prohlížeče (node --test).
import { validateCatalog, MAX_STEPS } from './catalog.js';
import { STOP_END, normalizeStop, stopMs } from './timer.js';

// Id „kategorie“ plánu na dětské obrazovce; slugify z názvu kategorie ho vyrobit nemůže (začíná ~).
export const PLAN_ID = '~plan';
export const PLAN_CATEGORY = { id: PLAN_ID, title: 'Plán dne', image: 'icon:plan', color: '#ffb300' };

export function planOf(catalog) {
  return catalog && Array.isArray(catalog.plan) ? catalog.plan : [];
}

// Zarážka kroku: z kroku, jinak z dlaždice, jinak dohrát a konec.
export function stepStop(step, item) {
  return normalizeStop(step && step.stop) ?? normalizeStop(item && item.stop) ?? STOP_END;
}

// Kroky, které jdou pustit: { index (pořadí v plánu), item, stop }; skryté a smazané dlaždice se přeskočí.
// Slyšený příběh v plánu zůstává – rodič ho do plánu dal schválně.
export function planSteps(catalog) {
  const items = new Map(((catalog && catalog.items) || []).map((it) => [it.id, it]));
  const out = [];
  planOf(catalog).forEach((step, index) => {
    const item = items.get(step.item);
    if (item && !item.hidden) out.push({ index, item, stop: stepStop(step, item) });
  });
  return out;
}

export function stepAt(catalog, index) {
  return planSteps(catalog).find((s) => s.index === index) || null;
}

// Další krok po kroku index (null = plán skončil).
export function nextStep(catalog, index) {
  return planSteps(catalog).find((s) => s.index > index) || null;
}

// Kategorie dětské obrazovky: plán (je-li v něm co pustit) jako první, pak kategorie katalogu.
export function kidsCategories(catalog) {
  const cats = (catalog && catalog.categories) || [];
  return planSteps(catalog).length ? [PLAN_CATEGORY, ...cats] : cats;
}

// Pro rodiče: kolik minut plán zabere a kolik kroků se hraje do konce.
export function planSummary(catalog) {
  const steps = planSteps(catalog);
  let minutes = 0;
  let toEnd = 0;
  for (const s of steps) {
    const ms = stopMs(s.stop);
    if (ms === null) toEnd += 1; else minutes += ms / 60000;
  }
  return { steps: steps.length, minutes, toEnd };
}

export function summaryText(catalog) {
  const { steps, minutes, toEnd } = planSummary(catalog);
  if (!steps) return 'Plán je prázdný: přidej dlaždice v pořadí, jak mají hrát.';
  const parts = [];
  if (minutes) parts.push(`${minutes} min`);
  if (toEnd) parts.push(`${toEnd}× dohrát do konce`);
  return `Celkem ${steps} ${steps === 1 ? 'položka' : steps < 5 ? 'položky' : 'položek'}: ${parts.join(' + ')}.`;
}

// --- Úpravy plánu: vstup se nemění, vrací { ok, catalog, errors } ---
const withPlan = (catalog, plan) => {
  const next = { ...catalog, categories: catalog.categories.map((c) => ({ ...c })), items: catalog.items.map((i) => ({ ...i })) };
  if (plan.length) next.plan = plan.map((s) => ({ ...s })); else delete next.plan;
  const errors = validateCatalog(next);
  return { ok: errors.length === 0, catalog: errors.length ? null : next, errors };
};

// Přidá dlaždici na konec plánu; zarážka z dlaždice, jinak dohrát a konec.
export function addToPlan(catalog, itemId) {
  const item = catalog.items.find((i) => i.id === itemId);
  if (!item) return { ok: false, catalog: null, errors: [`dlaždice ${itemId} není v katalogu`] };
  const plan = planOf(catalog);
  if (plan.some((s) => s.item === itemId)) return { ok: false, catalog: null, errors: ['Tahle dlaždice už v plánu je.'] };
  if (plan.length >= MAX_STEPS) return { ok: false, catalog: null, errors: [`Plán má nejvýš ${MAX_STEPS} kroků.`] };
  return withPlan(catalog, [...plan, { item: itemId, stop: normalizeStop(item.stop) ?? STOP_END }]);
}

export function removeStep(catalog, index) {
  return withPlan(catalog, planOf(catalog).filter((_, i) => i !== index));
}

export function moveStep(catalog, index, dir) {
  const plan = planOf(catalog).map((s) => ({ ...s }));
  const j = index + Math.sign(dir);
  if (index >= 0 && index < plan.length && j >= 0 && j < plan.length) [plan[index], plan[j]] = [plan[j], plan[index]];
  return withPlan(catalog, plan);
}

export function setStepStop(catalog, index, stop) {
  const plan = planOf(catalog).map((s) => ({ ...s }));
  if (!plan[index]) return { ok: false, catalog: null, errors: ['krok plánu neexistuje'] };
  plan[index].stop = normalizeStop(stop) ?? STOP_END;
  return withPlan(catalog, plan);
}

export function clearPlan(catalog) {
  return withPlan(catalog, []);
}

/* AthleteOS v11.0 - Local-First PWA Bridge, 0-ms Cache, Compact Coaches, Kcal-Hero & Missed-Days Batch */

/* ==================== PWA API-BRIDGE (GITHUB PAGES <-> GOOGLE APPS SCRIPT) ==================== */
const IS_PWA_MODE = !(typeof window !== 'undefined' && window.google && window.google.script && window.google.script.run);
const PWA_URL_KEY = 'ATHLETEOS_PWA_API_URL';
const PWA_TOKEN_KEY = 'ATHLETEOS_PWA_API_TOKEN';

function getPwaConfig() {
  try {
    return {
      url: (localStorage.getItem(PWA_URL_KEY) || '').trim(),
      token: (localStorage.getItem(PWA_TOKEN_KEY) || '').trim()
    };
  } catch (e) {
    return { url: '', token: '' };
  }
}

function hasPwaConfig() {
  const cfg = getPwaConfig();
  return !!(cfg.url && cfg.token);
}

function installPwaRpcBridge() {
  if (!IS_PWA_MODE) return;

  function makeRunner(onOk, onErr) {
    return new Proxy({}, {
      get(_, prop) {
        if (prop === 'withSuccessHandler') return fn => makeRunner(fn, onErr);
        if (prop === 'withFailureHandler') return fn => makeRunner(onOk, fn);
        if (prop === 'withUserObject') return () => makeRunner(onOk, onErr);
        return function(...args) {
          const cfg = getPwaConfig();
          if (!cfg.url || !cfg.token) {
            openPwaSetupModal('Bitte hinterlege einmalig deine Apps-Script-URL und dein App-Passwort.');
            if (typeof onErr === 'function') onErr(new Error('App noch nicht verbunden.'));
            return;
          }

          fetch(cfg.url, {
            method: 'POST',
            mode: 'cors',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ token: cfg.token, fn: String(prop), args })
          })
            .then(async res => {
              const rawText = await res.text();
              let parsed = null;
              try { parsed = JSON.parse(rawText); } catch (e) {}
              if (!parsed) {
                throw new Error('Unerwartete Server-Antwort (prüfe, ob Zugriff = "Jeder" in Apps Script aktiv ist).');
              }
              if (!parsed.ok) {
                if (parsed.authError) {
                  openPwaSetupModal(parsed.error || 'App-Passwort (Token) ungültig.');
                }
                throw new Error(parsed.error || 'Unbekannter API-Fehler');
              }
              if (typeof onOk === 'function') onOk(parsed.data);
            })
            .catch(err => {
              const msg = (err && err.message) ? err.message : String(err);
              if (typeof onErr === 'function') onErr(new Error(msg));
              else showToast('Verbindungsfehler: ' + msg, 5500);
            });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  Object.defineProperty(window.google.script, 'run', {
    configurable: true,
    get() { return makeRunner(null, null); }
  });
}

installPwaRpcBridge();

function registerPwaServiceWorker() {
  if (!IS_PWA_MODE || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js')
    .then(reg => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            nw.postMessage({ type: 'SKIP_WAITING' });
            showToast('App-Update installiert – wird beim nächsten Start aktiv.', 3500);
          }
        });
      });
    })
    .catch(() => {});
}

function openPwaSetupModal(msg) {
  const modal = document.getElementById('pwaSetupModal');
  if (!modal) return;
  const cfg = getPwaConfig();
  const urlEl = document.getElementById('pwaApiUrlInput');
  const tokEl = document.getElementById('pwaApiTokenInput');
  const msgEl = document.getElementById('pwaSetupMsg');
  const closeBtn = document.getElementById('pwaCloseBtn');
  if (urlEl) urlEl.value = cfg.url || '';
  if (tokEl) tokEl.value = cfg.token || '';
  if (msgEl) {
    msgEl.textContent = msg || 'Beide Angaben werden ausschließlich lokal auf diesem Gerät gespeichert.';
    msgEl.style.color = msg ? 'var(--amber)' : 'var(--muted)';
  }
  if (closeBtn) closeBtn.style.display = hasPwaConfig() ? 'inline-flex' : 'none';
  modal.style.display = 'flex';
}

function closePwaSetupModal() {
  const modal = document.getElementById('pwaSetupModal');
  if (modal) modal.style.display = 'none';
}

function savePwaConnection() {
  const url = (document.getElementById('pwaApiUrlInput')?.value || '').trim();
  const token = (document.getElementById('pwaApiTokenInput')?.value || '').trim();
  const msgEl = document.getElementById('pwaSetupMsg');
  const btn = document.getElementById('pwaConnectBtn');

  if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(url)) {
    if (msgEl) { msgEl.textContent = 'Bitte die vollständige Apps-Script Web-App-URL eingeben (endet auf /exec).'; msgEl.style.color = 'var(--red)'; }
    return;
  }
  if (!token || token.length < 6) {
    if (msgEl) { msgEl.textContent = 'Bitte dein geheimes App-Passwort (PWA_API_TOKEN) eingeben.'; msgEl.style.color = 'var(--red)'; }
    return;
  }

  try {
    localStorage.setItem(PWA_URL_KEY, url);
    localStorage.setItem(PWA_TOKEN_KEY, token);
  } catch (e) {}

  if (btn) { btn.disabled = true; btn.textContent = 'Prüfe Verbindung...'; }
  if (msgEl) { msgEl.textContent = 'Verbinde mit deinem Google Apps Script...'; msgEl.style.color = 'var(--muted)'; }

  google.script.run
    .withSuccessHandler(res => {
      if (btn) { btn.disabled = false; btn.textContent = 'Verbinden & prüfen'; }
      closePwaSetupModal();
      showToast(`Verbunden mit AthleteOS v${res?.version || '11.0'} ✓`, 3200);
      loadDataForDate('', true);
    })
    .withFailureHandler(err => {
      if (btn) { btn.disabled = false; btn.textContent = 'Verbinden & prüfen'; }
      if (msgEl) { msgEl.textContent = 'Fehler: ' + err.message; msgEl.style.color = 'var(--red)'; }
    })
    .pingPwaApi();
}

function clearLocalAppCache() {
  try {
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('ATHLETEOS_STATE_') || k.startsWith('ATHLETEOS_MISSED_')) {
        localStorage.removeItem(k);
      }
    });
  } catch (e) {}
  Object.keys(DAY_MEM_CACHE).forEach(k => delete DAY_MEM_CACHE[k]);
  Object.keys(DAY_FETCHED_AT).forEach(k => delete DAY_FETCHED_AT[k]);
  PREFETCH_STARTED_FOR = '';
  closePwaSetupModal();
  showToast('Lokaler Cache geleert – lade frische Daten...', 2500);
  loadDataForDate(SELECTED_DATE || '', true);
}

/* ==================== APP-ZUSTAND ==================== */
let STATE = null;
let SELECTED_DATE = '';
let CURRENT_SPORT_SUBTAB = 'Gesamt';
let CURRENT_NUT_VIEW = 'today';
let CURRENT_FOOD_LOG_TAB = 'shortcuts';
let LAST_SCANNED_MICROS = null;
let PORTION_MULT = 1;
let CLASSIC_MANAGE_MODE = false;
let NUT_SETTINGS_OPEN = false;
let VERDICT_DETAILS_OPEN = false;
let NUT_DETAILS_OPEN = false;
let AUTO_COACH_RUNNING = false;
let ACTIVE_LOAD_SEQ = 0;
let PREFETCH_STARTED_FOR = '';
let PDF_LIBS_PROMISE = null;
let MISSED_DRAFT = {};

const DAY_MEM_CACHE = {};
const DAY_FETCHED_AT = {};
const DAY_NEEDS_REVALIDATE = {};
const TAB_DIRTY = { cockpit: true, food: true, train: true, bio: true, races: true, coach: true };

const COACH_LOADING = {};
const COACH_EXPANDED = {};
const AUTO_COACH_ATTEMPTED = {};
const FOOD_PHOTOS = { main: [], qm: [] };
const UI_EXPAND = { plan: false, garmin: false, blood: false, micros: false };

/* ==================== THEME & EINFACHE KLAPP-PANELS ==================== */
function updateThemeButton() {
  const btn = document.getElementById('themeToggleBtn');
  const dark = document.documentElement.dataset.theme === 'dark';
  const meta = document.getElementById('metaThemeColor');
  if (meta) meta.setAttribute('content', dark ? '#0c0f14' : '#f5f2ec');
  if (!btn) return;
  btn.innerHTML = dark ? uiIcon('sun', 'ui-ico-md') : uiIcon('moon', 'ui-ico-md');
  btn.title = dark ? 'Zum hellen Editorial-Modus wechseln' : 'Zum dunklen Obsidian-Modus wechseln';
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('ATHLETEOS_THEME', next); } catch (e) {}
  updateThemeButton();
  if (STATE) renderAll();
}

function toggleSimplePanel(panelId, btnId) {
  const p = document.getElementById(panelId);
  const b = document.getElementById(btnId);
  if (!p) return;
  const open = p.style.display === 'none' || !p.style.display;
  p.style.display = open ? 'block' : 'none';
  if (b) b.textContent = open ? 'Schließen ▲' : 'Öffnen ▼';
}

function toggleVerdictDetails() {
  VERDICT_DETAILS_OPEN = !VERDICT_DETAILS_OPEN;
  const box = document.getElementById('verdictExtraBox');
  const btn = document.getElementById('verdictDetailsToggleBtn');
  if (box) box.style.display = VERDICT_DETAILS_OPEN ? 'block' : 'none';
  if (btn) btn.textContent = VERDICT_DETAILS_OPEN ? 'Gründe & Zeitfenster ▲' : 'Gründe & Zeitfenster ▾';
}

function toggleNutEnergyDetails() {
  NUT_DETAILS_OPEN = !NUT_DETAILS_OPEN;
  const box = document.getElementById('nutEnergyDetailsBox');
  const btn = document.getElementById('nutDetailsToggleBtn');
  if (box) box.style.display = NUT_DETAILS_OPEN ? 'block' : 'none';
  if (btn) btn.textContent = NUT_DETAILS_OPEN ? 'Details ausblenden ▲' : 'Verbrauch, Morgen & Vortag ▾';
}

function toggleNutSettingsPanel() {
  NUT_SETTINGS_OPEN = !NUT_SETTINGS_OPEN;
  const panel = document.getElementById('nutSettingsPanel');
  const btn = document.getElementById('nutSettingsToggleBtn');
  if (panel) panel.style.display = NUT_SETTINGS_OPEN ? 'block' : 'none';
  if (btn) btn.textContent = NUT_SETTINGS_OPEN ? 'Schließen ▲' : 'Anpassen ▼';
}

function switchNutHeroView(view) {
  CURRENT_NUT_VIEW = view === 'week' ? 'week' : 'today';
  const vToday = document.getElementById('nutHeroView_today');
  const vWeek = document.getElementById('nutHeroView_week');
  if (vToday) vToday.style.display = CURRENT_NUT_VIEW === 'today' ? 'block' : 'none';
  if (vWeek) vWeek.style.display = CURRENT_NUT_VIEW === 'week' ? 'block' : 'none';
  document.querySelectorAll('#nutPeriodSwitch .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.nutView === CURRENT_NUT_VIEW);
  });
}

function switchFoodLogTab(tabKey) {
  CURRENT_FOOD_LOG_TAB = tabKey || 'shortcuts';
  document.querySelectorAll('#foodLogTabBar .food-tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.foodTab === CURRENT_FOOD_LOG_TAB);
  });
  ['shortcuts', 'scanner', 'log'].forEach(k => {
    const p = document.getElementById('foodSubPane_' + k);
    if (p) p.classList.toggle('active', k === CURRENT_FOOD_LOG_TAB);
  });
}

/* ==================== INSTANT-BOOT RAM- & LOCALSTORAGE-CACHE (7-TAGE-PREFETCH) ==================== */
function lsKeyFor(dateStr) { return 'ATHLETEOS_STATE_V110_' + (dateStr || 'TODAY'); }

function storeDayInCaches(d, markFresh) {
  if (!d || !d.selectedDate) return;
  DAY_MEM_CACHE[d.selectedDate] = d;
  if (markFresh) {
    DAY_FETCHED_AT[d.selectedDate] = Date.now();
    delete DAY_NEEDS_REVALIDATE[d.selectedDate];
  }
  try {
    const str = JSON.stringify(d);
    localStorage.setItem(lsKeyFor(d.selectedDate), str);
    if (d.isToday) localStorage.setItem(lsKeyFor('TODAY'), str);
  } catch (e) {}
}

function saveStateToLocalCache(d) {
  storeDayInCaches(d, false);
}

function readStateFromAnyCache(dateStr) {
  const key = dateStr || formatLocalYMD(new Date());
  if (DAY_MEM_CACHE[key]) return DAY_MEM_CACHE[key];
  try {
    const raw = localStorage.getItem(lsKeyFor(dateStr || 'TODAY'));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!dateStr) {
      const localToday = formatLocalYMD(new Date());
      if (parsed.selectedDate && parsed.selectedDate !== localToday) return null;
    }
    if (parsed && parsed.selectedDate) DAY_MEM_CACHE[parsed.selectedDate] = parsed;
    return parsed;
  } catch (e) { return null; }
}

function markOtherDaysStale(changedDateStr) {
  Object.keys(DAY_MEM_CACHE).forEach(dStr => {
    if (dStr !== changedDateStr) DAY_NEEDS_REVALIDATE[dStr] = true;
  });
}

function prefetchRecentDays(baseDateStr) {
  const target = baseDateStr || (STATE && STATE.realToday) || formatLocalYMD(new Date());
  if (PREFETCH_STARTED_FOR === target) return;
  PREFETCH_STARTED_FOR = target;

  setTimeout(() => {
    google.script.run
      .withSuccessHandler(bundle => {
        if (!bundle || !bundle.days) return;
        Object.keys(bundle.days).forEach(dStr => {
          if (dStr !== SELECTED_DATE || !STATE) {
            storeDayInCaches(bundle.days[dStr], true);
          }
        });
      })
      .withFailureHandler(() => { PREFETCH_STARTED_FOR = ''; })
      .getRecentDaysBundle(target, 7);
  }, 350);
}

function setBgSyncIndicator(visible, text) {
  const el = document.getElementById('bgSyncBadge');
  if (!el) return;
  el.style.display = visible ? 'inline-block' : 'none';
  if (text) el.textContent = text;
}

/* ==================== ALLGEMEINE HELFER & DEUTSCHE ZAHLENFORMATIERUNG ==================== */
function formatLocalYMD(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function currentHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function initMealTimeInputs(forceReset) {
  const now = currentHHMM();
  ['scanMealTime', 'shortcutMealTime', 'qmMealTime'].forEach(id => {
    const el = document.getElementById(id);
    if (el && (forceReset || !el.value)) el.value = now;
  });
}

function resetTimeToNow(inputId) {
  const el = document.getElementById(inputId);
  const now = currentHHMM();
  if (el) {
    el.value = now;
    showToast(`Uhrzeit auf ${now} Uhr gesetzt.`, 1400);
  }
}

function fmtDateDM(ymd) {
  if (!ymd) return '--';
  const p = String(ymd).slice(0, 10).split('-');
  if (p.length !== 3) return ymd;
  const mon = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  return `${Number(p[2])}.${mon[Number(p[1]) - 1] || p[1]}`;
}

function fmtDateMY(ymd) {
  if (!ymd) return '--';
  const p = String(ymd).slice(0, 10).split('-');
  if (p.length !== 3) return ymd;
  const mon = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  return `${mon[Number(p[1]) - 1] || p[1]} ${p[0].slice(2)}`;
}

function fmtDE(val, maxDec) {
  if (val === null || val === undefined || val === '' || isNaN(Number(val))) return '--';
  const n = Number(val);
  const d = (maxDec !== undefined && maxDec !== null) ? Number(maxDec) : 1;
  const factor = Math.pow(10, d);
  const rounded = Math.round(n * factor) / factor;
  return String(rounded).replace('.', ',');
}

function fmtAcwr2(val) {
  if (val === null || val === undefined || val === '' || isNaN(Number(val))) return '--';
  return Number(val).toFixed(2).replace('.', ',');
}

function fmtEur(val) {
  return Number(val || 0).toFixed(2).replace('.', ',') + ' €';
}

function fmt1(v) { return fmtDE(v, 1); }

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseMdSafe(text) {
  if (typeof safeParseMd === 'function') return safeParseMd(text);
  const raw = String(text || '');
  if (typeof marked !== 'undefined' && marked && typeof marked.parse === 'function') return marked.parse(raw);
  return escHtml(raw).replace(/\n/g, '<br>');
}

function formatCoachLine(item) {
  if (typeof item === 'string') return item.trim();
  if (item && typeof item === 'object') {
    const zeit = item.uhrzeit || item.zeit || item.time || '';
    const titel = item.gericht || item.mahlzeit || item.name || item.vorschlag || item.text || item.titel || '';
    const info = item.hinweis || item.nutzen || item.makros || item.details || item.beschreibung || '';
    if (zeit || titel) return `${zeit ? zeit + ': ' : ''}${titel}${info ? ' (' + info + ')' : ''}`;
    return Object.values(item).filter(Boolean).join(' – ');
  }
  return String(item || '').trim();
}

function translateSport(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('triathlon') || s.includes('multi_sport') || s.includes('multisport')) return 'Triathlon';
  if (s.includes('ski') || s.includes('snowboard') || s.includes('piste')) return 'Skifahren';
  if (s.includes('padel') || s.includes('paddel')) return 'Padel';
  if (s.includes('tennis')) return 'Tennis';
  if (s.includes('treadmill')) return 'Laufband';
  if (s.includes('trail')) return 'Trailrunning';
  if (s.includes('run')) return 'Laufen';
  if (s.includes('indoor_cycl') || s.includes('virtual_ride')) return 'Indoor-Rad';
  if (s.includes('cycl') || s.includes('bik')) return 'Radfahren';
  if (s.includes('swim')) return 'Schwimmen';
  if (s.includes('strength')) return 'Krafttraining';
  if (s.includes('yoga') || s.includes('pilates') || s.includes('stretch') || s.includes('mobility') || s.includes('dehn')) return 'Yoga / Dehnen';
  if (s.includes('hik')) return 'Wandern';
  if (s.includes('row')) return 'Rudern';
  if (s.includes('walk')) return 'Spaziergang';
  return raw || 'Training';
}

function toggleBox(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function showToast(msg, ms = 3000) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(window._tt);
  window._tt = setTimeout(() => { t.style.display = 'none'; }, ms);
}

function getActiveTabId() {
  const pane = document.querySelector('.tab-pane.active');
  return pane ? pane.id.replace('tab-', '') : 'cockpit';
}

function markAllTabsDirty() {
  Object.keys(TAB_DIRTY).forEach(k => { TAB_DIRTY[k] = true; });
}

function resolveSportMetricInfoKey(sportKey, label) {
  const l = String(label || '').toLowerCase();
  if (sportKey === 'Laufen') {
    if (l.includes('kadenz') || l.includes('schritt')) return 'runCadence';
    if (l.includes('bodenkontakt') || l.includes('gct')) return 'runGct';
    if (l.includes('vertikal')) return 'runVertRatio';
    if (l.includes('herzfrequenz')) return 'runHr';
    if (l.includes('vo2')) return 'runVo2max';
    if (l.includes('effizienz')) return 'runEff';
  } else if (sportKey === 'Radfahren') {
    if (l.includes('leistung') || l.includes('watt')) return 'bikePower';
    if (l.includes('trittfrequenz')) return 'bikeCadence';
    if (l.includes('tempo')) return 'bikeSpeed';
    if (l.includes('herzfrequenz')) return 'bikeHr';
    if (l.includes('vo2')) return 'bikeVo2max';
  } else if (sportKey === 'Schwimmen') {
    if (l.includes('einheiten')) return 'swimCount';
    if (l.includes('dauer')) return 'swimDur';
    if (l.includes('pace')) return 'swimPace';
    if (l.includes('herzfrequenz')) return 'swimHr';
  } else if (sportKey === 'Krafttraining') {
    if (l.includes('einheiten')) return 'strengthCount';
    if (l.includes('dauer')) return 'strengthDur';
    if (l.includes('herzfrequenz')) return 'strengthHr';
  }
  return '';
}

/* ==================== VERPASSTE KALORIENTAGE: BANNER & 10-SEKUNDEN-SCHNELL-MODAL ==================== */
function renderMissedDaysBanner() {
  const banner = document.getElementById('missedDaysBanner');
  const textEl = document.getElementById('missedDaysBannerText');
  if (!banner || !textEl || !STATE) return;

  const missed = STATE.analytics?.missedFoodDays || [];
  let dismissed = false;
  try {
    dismissed = localStorage.getItem('ATHLETEOS_MISSED_DISMISSED_' + STATE.realToday) === '1';
  } catch (e) {}

  if (!missed.length || dismissed) {
    banner.style.display = 'none';
    return;
  }

  const datesTxt = missed.slice(0, 3).map(m => `${m.weekday} ${m.label}`).join(', ') + (missed.length > 3 ? ` (+${missed.length - 3})` : '');
  const label = missed.length === 1 ? '1 offener Kalorientag' : `${missed.length} offene Kalorientage`;
  textEl.innerHTML = `<span class="ico-inline">${uiIcon('utensils', 'ui-ico-xs ico-amber')} <strong>${label}:</strong> ${escHtml(datesTxt)}</span>`;
  banner.style.display = 'flex';
}

function dismissMissedBanner() {
  if (STATE?.realToday) {
    try { localStorage.setItem('ATHLETEOS_MISSED_DISMISSED_' + STATE.realToday, '1'); } catch (e) {}
  }
  const banner = document.getElementById('missedDaysBanner');
  if (banner) banner.style.display = 'none';
}

function openMissedDaysModal() {
  const missed = STATE?.analytics?.missedFoodDays || [];
  if (!missed.length) return showToast('Alle letzten 7 Tage sind bereits erfasst ✓');

  MISSED_DRAFT = {};
  missed.forEach(m => {
    const defPreset = m.presets.find(p => p.key === 'target') || m.presets[1] || m.presets[0];
    MISSED_DRAFT[m.datum] = {
      datum: m.datum,
      presetKey: defPreset.key,
      kcal: defPreset.kcal,
      protein_g: defPreset.protein_g,
      fett_g: defPreset.fett_g,
      label: `Tagesschätzung (${defPreset.name})`,
      skip: false
    };
  });

  renderMissedDaysModalList();
  document.getElementById('missedDaysModal').style.display = 'flex';
}

function closeMissedDaysModal() {
  const el = document.getElementById('missedDaysModal');
  if (el) el.style.display = 'none';
}

function selectMissedDayPreset(datum, presetKey) {
  const dayObj = (STATE?.analytics?.missedFoodDays || []).find(m => m.datum === datum);
  if (!dayObj) return;
  const p = (dayObj.presets || []).find(x => x.key === presetKey);
  if (!p) return;
  MISSED_DRAFT[datum] = {
    datum,
    presetKey: p.key,
    kcal: p.kcal,
    protein_g: p.protein_g,
    fett_g: p.fett_g,
    label: `Tagesschätzung (${p.name})`,
    skip: false
  };
  renderMissedDaysModalList();
}

function onMissedDayCustomKcal(datum, rawVal) {
  const kcal = Math.round(Number(rawVal || 0));
  if (!MISSED_DRAFT[datum]) MISSED_DRAFT[datum] = { datum };
  MISSED_DRAFT[datum].presetKey = 'custom';
  MISSED_DRAFT[datum].kcal = kcal;
  MISSED_DRAFT[datum].protein_g = Math.round((kcal * 0.25) / 4);
  MISSED_DRAFT[datum].fett_g = Math.round((kcal * 0.30) / 9);
  MISSED_DRAFT[datum].label = 'Tagesschätzung (Individuell)';
  MISSED_DRAFT[datum].skip = kcal <= 0;
}

function toggleMissedDaySkip(datum) {
  if (!MISSED_DRAFT[datum]) return;
  MISSED_DRAFT[datum].skip = !MISSED_DRAFT[datum].skip;
  renderMissedDaysModalList();
}

function renderMissedDaysModalList() {
  const listEl = document.getElementById('missedDaysList');
  if (!listEl || !STATE) return;
  const missed = STATE.analytics?.missedFoodDays || [];

  listEl.innerHTML = missed.map(m => {
    const dr = MISSED_DRAFT[m.datum] || {};
    const isSkipped = !!dr.skip;
    const sportTxt = m.sports && m.sports.length ? m.sports.join(', ') : (m.isSick ? 'Krank / Erhalt' : 'Ruhetag');
    const btns = (m.presets || []).map(p => {
      const isAct = !isSkipped && dr.presetKey === p.key;
      return `<button type="button" class="missed-preset-btn ${isAct ? 'active' : ''}" onclick="selectMissedDayPreset('${m.datum}','${p.key}')">
        ${escHtml(p.name)}<span>~${p.kcal} kcal</span>
      </button>`;
    }).join('');

    return `<div class="missed-day-card" style="${isSkipped ? 'opacity:0.55;' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div>
          <strong style="font-size:13px;">${m.weekday} · ${m.label}</strong>
          <span class="badge b-beige" style="margin-left:5px;">Tag ${m.dayType} · ${escHtml(sportTxt)}</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" onclick="toggleMissedDaySkip('${m.datum}')">${isSkipped ? 'Einbeziehen' : 'Überspringen'}</button>
      </div>
      ${!isSkipped ? `
        <div class="missed-presets-grid">${btns}</div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
          <span style="font-size:11px;color:var(--muted);white-space:nowrap;">Oder exakt (kcal):</span>
          <input type="number" value="${dr.kcal || ''}" placeholder="kcal" oninput="onMissedDayCustomKcal('${m.datum}', this.value)" style="margin:0;padding:5px 9px;font-size:12px;max-width:115px;">
          <span style="font-size:11px;color:var(--muted);">Ziel: ${m.targetKcal} · Verbr.: ${m.projectedBurn}</span>
        </div>
      ` : ''}
    </div>`;
  }).join('');
}

function submitMissedDaysBatch() {
  const entries = Object.values(MISSED_DRAFT).filter(x => !x.skip && Number(x.kcal) > 0);
  if (!entries.length) {
    closeMissedDaysModal();
    return;
  }

  // 0-ms optimistisches Schließen + Banner entfernen
  closeMissedDaysModal();
  if (STATE && STATE.analytics) {
    const savedDates = new Set(entries.map(e => e.datum));
    STATE.analytics.missedFoodDays = (STATE.analytics.missedFoodDays || []).filter(m => !savedDates.has(m.datum));
    renderMissedDaysBanner();
  }

  setBgSyncIndicator(true, 'Nachholen...');
  showToast(`${entries.length} ${entries.length === 1 ? 'Tag wird' : 'Tage werden'} gespeichert...`, 2600);
  const reqDate = SELECTED_DATE;

  google.script.run
    .withSuccessHandler(res => {
      setBgSyncIndicator(false);
      PREFETCH_STARTED_FOR = '';
      if (res && res.dashboard) {
        applyFreshState(res.dashboard, `${res.savedCount || entries.length} offene Tage nachgetragen ✓`);
        prefetchRecentDays(res.dashboard.realToday);
      }
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler beim Nachtragen: ' + e.message, 6000);
    })
    .saveMissedDaysBatch(entries, reqDate);
}

/* ==================== 3-JAHRES-KI-KOSTENTRACKER ==================== */
function openCostModal() {
  const u = STATE?.aiUsage;
  const sumEl = document.getElementById('costModalSummary');
  const bodyEl = document.getElementById('costModalBody');
  if (!u || !sumEl || !bodyEl) return;

  const monNames = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  const total3y = u.total3yEur !== undefined ? u.total3yEur : (u.spendEur || 0);

  sumEl.innerHTML = `Aktueller Monat (<strong>${escHtml(u.ym || '--')}</strong>): <strong>${fmtEur(u.spendEur)}</strong> · Heute: <strong>${u.callsToday}/${u.maxDaily}</strong> Calls · 3-Jahres-Gesamt: <strong>${fmtEur(total3y)}</strong>`;

  let years = Array.isArray(u.years) && u.years.length ? u.years : null;
  if (!years) {
    const curY = Number(String(u.ym || '2026').slice(0, 4)) || new Date().getFullYear();
    years = [curY, curY - 1, curY - 2].map(y => ({
      year: y,
      totalEur: y === curY ? (u.spendEur || 0) : 0,
      totalUsd: y === curY ? (u.spendUsd || 0) : 0,
      months: Array.from({ length: 12 }, (_, idx) => {
        const mk = `${y}-${String(idx + 1).padStart(2, '0')}`;
        const isMatch = mk === u.ym;
        return { ym: mk, month: idx + 1, eur: isMatch ? (u.spendEur || 0) : 0, usd: isMatch ? (u.spendUsd || 0) : 0 };
      })
    }));
  }

  bodyEl.innerHTML = years.map(yr => `
    <div class="cost-year-block">
      <div class="cost-year-head">
        <span>${yr.year}</span>
        <span>${fmtEur(yr.totalEur)} <span style="font-size:11px;font-weight:500;color:var(--muted);">(${Number(yr.totalUsd || 0).toFixed(2).replace('.', ',')} $)</span></span>
      </div>
      <div class="cost-months-grid">
        ${(yr.months || []).map(mo => {
          const isCur = mo.ym === u.ym;
          const isEmpty = !isCur && Number(mo.eur || 0) <= 0;
          const cls = ['cost-month-cell', isCur ? 'is-cur' : '', isEmpty ? 'is-empty' : ''].filter(Boolean).join(' ');
          return `<div class="${cls}" title="${monNames[mo.month - 1]} ${yr.year}: ${fmtEur(mo.eur)}">
            <span class="cost-m-lbl">${monNames[mo.month - 1]}</span>
            <span class="cost-val">${fmtEur(mo.eur)}</span>
          </div>`;
        }).join('')}
      </div>
    </div>`).join('');

  document.getElementById('costModal').style.display = 'flex';
}

function closeCostModal() {
  const el = document.getElementById('costModal');
  if (el) el.style.display = 'none';
}

/* ==================== NAVIGATION, LAZY TAB RENDERING & 0-MS TAGES-UMSCHALTER ==================== */
function renderTabById(tabId) {
  if (!STATE) return;
  if (tabId === 'cockpit') {
    renderCockpitTab();
  } else if (tabId === 'food') {
    initMealTimeInputs(false);
    renderRoutineLists();
    renderNutritionDashboard();
  } else if (tabId === 'train') {
    renderTrainingTab();
    renderDecentralizedGoals();
    if (typeof Chart !== 'undefined') renderTrainCharts();
  } else if (tabId === 'bio') {
    renderBodyTab();
    renderDecentralizedGoals();
    if (typeof Chart !== 'undefined') renderBioCharts();
  } else if (tabId === 'races') {
    renderRacesTab();
    renderDecentralizedGoals();
    if (typeof Chart !== 'undefined') renderRaceCharts();
  } else if (tabId === 'coach') {
    renderCoachTab();
  }
  TAB_DIRTY[tabId] = false;
  bindInfoIcons();
}

function triggerActiveTabCoaches(tabId) {
  if (!STATE || !STATE.analytics?.coaches) return;
  const c = STATE.analytics.coaches;
  if (tabId === 'bio' && c.needsBlood) autoLoadCoachBox('BLOOD', false);
  if (tabId === 'train' && CURRENT_SPORT_SUBTAB !== 'Gesamt' && c.canAutoRefresh && c.sportNeedsAutoRefresh?.[CURRENT_SPORT_SUBTAB]) {
    const spKey = 'SPORT_' + CURRENT_SPORT_SUBTAB;
    const attemptId = SELECTED_DATE + '_' + spKey;
    if (!AUTO_COACH_ATTEMPTED[attemptId]) {
      AUTO_COACH_ATTEMPTED[attemptId] = true;
      autoLoadCoachBox(spKey, true);
    }
  }
}

function switchTab(id) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
  const pane = document.getElementById('tab-' + id);
  if (pane) pane.classList.add('active');
  if (!STATE) return;

  if (TAB_DIRTY[id]) {
    renderTabById(id);
  } else {
    if (id === 'food') initMealTimeInputs(false);
    if (typeof Chart !== 'undefined') {
      if (id === 'train') renderTrainCharts();
      if (id === 'bio') renderBioCharts();
      if (id === 'races') renderRaceCharts();
    }
  }
  triggerActiveTabCoaches(id);
}

function openSportAnalysis(sportKey) {
  switchTab('train');
  selectSportSubTab(sportKey);
}

function runPostStateBackgroundTasks(d) {
  if (!d) return;
  if (d.isToday) prefetchRecentDays(d.realToday);

  if (d.needsMorningSync) {
    setBgSyncIndicator(true, 'Oura...');
    const reqDate = d.selectedDate;
    google.script.run
      .withSuccessHandler(fresh => {
        setBgSyncIndicator(false);
        if (fresh) {
          storeDayInCaches(fresh, true);
          if (fresh.selectedDate === SELECTED_DATE) {
            STATE = fresh;
            renderAll();
            showToast('Oura & Schritte aktualisiert ✓', 2200);
            maybeRunDailyAutoCoaches();
          }
        }
      })
      .withFailureHandler(() => {
        setBgSyncIndicator(false);
        maybeRunDailyAutoCoaches();
      })
      .runMorningAutoSync(reqDate);
  } else {
    maybeRunDailyAutoCoaches();
  }

  if (d.needsAutoAnalysis) {
    const reqDate = d.selectedDate;
    google.script.run
      .withSuccessHandler(updated => {
        if (updated) {
          storeDayInCaches(updated, true);
          if (updated.selectedDate === SELECTED_DATE) {
            STATE = updated;
            renderAll();
          }
        }
      })
      .analyzeMissingForDate(reqDate);
  }
}

function loadDataForDate(dateStr, forceFresh) {
  const reqSeq = ++ACTIVE_LOAD_SEQ;
  updateThemeButton();
  bindInfoIcons();
  initMealTimeInputs(true);
  MC_DRAFT = null;
  ILL_DRAFT = null;
  MC_EDIT_OPEN = false;
  if (typeof MC_PANEL_OPEN !== 'undefined') MC_PANEL_OPEN = false;

  if (IS_PWA_MODE && !hasPwaConfig()) {
    openPwaSetupModal();
    return;
  }

  const cached = !forceFresh ? readStateFromAnyCache(dateStr) : null;

  if (cached) {
    STATE = cached;
    SELECTED_DATE = cached.selectedDate;
    renderAll();

    const fetchedAt = DAY_FETCHED_AT[cached.selectedDate] || 0;
    const isWarm = fetchedAt > 0 && (Date.now() - fetchedAt < 180000) && !DAY_NEEDS_REVALIDATE[cached.selectedDate];
    if (isWarm) {
      setBgSyncIndicator(false);
      runPostStateBackgroundTasks(cached);
      return;
    }
    setBgSyncIndicator(true, 'Sync...');
  } else {
    setBgSyncIndicator(true, 'Lädt...');
    if (dateStr) showToast(`Lade ${fmtDateDM(dateStr)}...`, 2600);
  }

  google.script.run
    .withSuccessHandler(d => {
      if (d) storeDayInCaches(d, true);
      if (reqSeq !== ACTIVE_LOAD_SEQ) return;
      setBgSyncIndicator(false);
      STATE = d;
      SELECTED_DATE = d.selectedDate;
      MC_DRAFT = null;
      ILL_DRAFT = null;
      renderAll();
      runPostStateBackgroundTasks(d);
    })
    .withFailureHandler(e => {
      if (reqSeq !== ACTIVE_LOAD_SEQ) return;
      setBgSyncIndicator(false);
      showToast('Ladefehler: ' + e.message, 6500);
    })
    .getDashboardData(dateStr || '', !!forceFresh);
}

function bootApp() {
  updateThemeButton();
  bindInfoIcons();
  initMealTimeInputs(true);
  registerPwaServiceWorker();

  const pwaBtn = document.getElementById('pwaSettingsBtn');
  if (pwaBtn) pwaBtn.style.display = IS_PWA_MODE ? 'inline-flex' : 'none';

  const localToday = formatLocalYMD(new Date());
  const boot = (typeof window.__BOOT_STATE__ === 'object' && window.__BOOT_STATE__ && window.__BOOT_STATE__.selectedDate)
    ? window.__BOOT_STATE__
    : null;

  if (boot && boot.selectedDate === localToday) {
    window.__BOOT_STATE__ = null;
    storeDayInCaches(boot, true);
    STATE = boot;
    SELECTED_DATE = boot.selectedDate;
    renderAll();
    runPostStateBackgroundTasks(boot);
    return;
  }

  loadDataForDate('', false);
}

function shiftSelectedDate(deltaDays) {
  if (!SELECTED_DATE) return;
  const parts = SELECTED_DATE.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2] + deltaDays);
  const ymd = formatLocalYMD(dt);
  if (STATE && ymd > STATE.realToday) return;
  loadDataForDate(ymd, false);
}

function jumpToDate(val) {
  if (!val) return;
  if (STATE && val > STATE.realToday) {
    showToast('Zukünftige Tage haben noch keine Messdaten.');
    document.getElementById('datePickerInput').value = SELECTED_DATE;
    return;
  }
  loadDataForDate(val, false);
}

function jumpToToday() { if (STATE) loadDataForDate(STATE.realToday, false); }

/* ==================== AUTOMATISCHER TAGES-COACH-TRIGGER ==================== */
function maybeRunDailyAutoCoaches() {
  if (AUTO_COACH_RUNNING || !STATE || !STATE.isToday) return;
  const c = STATE.analytics?.coaches;
  if (!c || !c.canAutoRefresh || !Array.isArray(c.autoRefreshQueue) || !c.autoRefreshQueue.length) return;

  const reqDate = SELECTED_DATE;
  const pending = c.autoRefreshQueue.filter(k => !AUTO_COACH_ATTEMPTED[reqDate + '_' + k]);
  if (!pending.length) return;

  AUTO_COACH_RUNNING = true;
  setBgSyncIndicator(true, 'Coaches...');

  const runNext = idx => {
    if (idx >= pending.length || SELECTED_DATE !== reqDate) {
      AUTO_COACH_RUNNING = false;
      setBgSyncIndicator(false);
      return;
    }
    const key = pending[idx];
    AUTO_COACH_ATTEMPTED[reqDate + '_' + key] = true;

    if (key === 'OVERVIEW') {
      google.script.run
        .withSuccessHandler(res => {
          if (res && res.dashboard) {
            storeDayInCaches(res.dashboard, true);
            if (res.dashboard.selectedDate === SELECTED_DATE) {
              STATE = res.dashboard;
              renderAll();
            }
          }
          runNext(idx + 1);
        })
        .withFailureHandler(() => runNext(idx + 1))
        .refreshAmpelAndOverview(reqDate);
      return;
    }

    google.script.run
      .withSuccessHandler(res => {
        if (SELECTED_DATE === reqDate) applyCoachBoxResult(res);
        runNext(idx + 1);
      })
      .withFailureHandler(() => runNext(idx + 1))
      .getOrGenerateCoachBox(key, reqDate, true);
  };

  runNext(0);
}

/* ==================== KOMPAKTE 2-ZEILEN KI-COACH-TEASER & SCROLL-BOXEN ==================== */
function toggleCoachExpand(cacheKey) {
  COACH_EXPANDED[cacheKey] = !COACH_EXPANDED[cacheKey];
  if (!STATE) return;
  const c = STATE.analytics.coaches;
  if (cacheKey === 'OVERVIEW') renderOverviewCoachGateAware();
  else if (cacheKey === 'NUTRITION') renderUnifiedCoachBox('nutritionCoachBox', 'Ernährung', c.nutrition, '', 'NUTRITION');
  else if (cacheKey === 'SPORT_Gesamt') renderUnifiedCoachBox('sportOverallCoachBox', 'Training', c.sportGesamt, '', 'SPORT_Gesamt');
  else if (cacheKey === 'BODY') renderUnifiedCoachBox('bodyCoachBox', 'Körper', c.body, '', 'BODY');
  else if (cacheKey === 'RACES') renderUnifiedCoachBox('raceCoachBox', 'Wettkämpfe', c.races, '', 'RACES');
  else if (cacheKey === 'BLOOD') renderBloodCoachBox();
  else if (String(cacheKey).startsWith('SPORT_')) {
    const sp = String(cacheKey).replace('SPORT_', '');
    if (STATE.analytics.sportStats?.[sp]) {
      renderUnifiedCoachBox('sdCoachTipsBox', sp, STATE.analytics.sportStats[sp].tips, '', cacheKey);
    }
  }
}

function getStaleInfoForCoach(cacheKey, data) {
  if (!data || !STATE?.analytics?.coaches) return null;
  const staleMap = STATE.analytics.coaches.stale || {};
  if (staleMap[cacheKey]?.isStale) return staleMap[cacheKey];

  if (String(cacheKey || '').startsWith('SPORT_') && cacheKey !== 'SPORT_Gesamt') {
    const liveSig = STATE.analytics.coaches.sigs?.SPORT_Gesamt || '';
    if (data.stand_datum && data.stand_datum !== SELECTED_DATE) {
      return { isStale: true, reason: `Stand ${fmtDateDM(data.stand_datum)} – neue Daten vorhanden.` };
    }
    if (data.live_sig && liveSig && String(data.live_sig) !== String(liveSig)) {
      return { isStale: true, reason: `Trainings/Status seit ${data.stand_zeit || fmtDateDM(data.stand_datum)} geändert.` };
    }
    if (!data.live_sig && staleMap.SPORT_Gesamt?.isStale) return staleMap.SPORT_Gesamt;
  }
  return null;
}

function renderUnifiedCoachBox(elId, label, data, emptyMsg, cacheKey) {
  const box = document.getElementById(elId);
  if (!box) return;
  if (!data) {
    box.innerHTML = `<span style="color:var(--muted);">${emptyMsg || 'Tippe oben auf „KI-Coach“, um eine aktuelle Auswertung zu erstellen.'}</span>`;
    return;
  }

  const headText = data.kurzfazit || data.einordnung || '';
  const standStr = data.stand_datum
    ? `${fmtDateDM(data.stand_datum)}${data.stand_zeit ? ' · ' + data.stand_zeit : ''}`
    : '';
  const tipps = (data.tipps || []).map(formatCoachLine).filter(Boolean);
  const plan = (data.essensplan || []).map(formatCoachLine).filter(Boolean);
  const isTomorrowPlan = plan.length > 0 && plan.every(p => /^morgen\b/i.test(p));
  const planHeading = isTomorrowPlan ? 'Vorschläge für morgen:' : 'Empfohlene Mahlzeiten:';
  const muster = String(data.muster || '').trim();
  const hasDetails = tipps.length > 0 || plan.length > 0 || !!muster;
  const isExpanded = !!window.PDF_EXPORT_MODE || (cacheKey && !!COACH_EXPANDED[cacheKey]);

  const stale = cacheKey ? getStaleInfoForCoach(cacheKey, data) : null;
  const staleBanner = (stale && stale.isStale)
    ? `<div class="coach-stale-hint">
        <span class="ico-inline">${uiIcon('info', 'ui-ico-xs')} ${escHtml(stale.reason)}</span>
        <button type="button" class="btn btn-ghost btn-sm" onclick="refreshCoachBox('${cacheKey}')">${uiIcon('sync', 'ui-ico-xs')} Aktualisieren</button>
      </div>`
    : '';

  const moreBtn = (hasDetails && cacheKey && !window.PDF_EXPORT_MODE)
    ? `<button type="button" class="coach-more-btn" onclick="toggleCoachExpand('${cacheKey}')">${isExpanded ? '▲' : 'Details ▾'}</button>`
    : '';

  const detailsHtml = (hasDetails && isExpanded)
    ? `<div class="coach-expanded-body">
        ${tipps.length ? `<ul style="padding-left:17px;margin-top:2px;">${tipps.map(t => `<li style="margin-bottom:3px;">${t}</li>`).join('')}</ul>` : ''}
        ${plan.length ? `<div style="margin-top:7px;padding-top:6px;border-top:1px solid var(--divider);"><strong class="ico-inline" style="font-size:11.5px;">${uiIcon('clock', 'ui-ico-xs')} ${planHeading}</strong><ul style="padding-left:17px;margin-top:3px;">${plan.map(p => `<li style="margin-bottom:3px;">${p}</li>`).join('')}</ul></div>` : ''}
        ${muster ? `<div class="coach-pattern"><span class="ico-inline">${uiIcon('sparkle', 'ui-ico-xs')} <strong>Muster:</strong></span> ${muster}</div>` : ''}
      </div>`
    : '';

  box.innerHTML = `
    <div class="coach-teaser-row">
      <div class="coach-teaser-text ${!isExpanded ? 'clamped' : ''}">
        <strong>Coach${standStr ? ' (' + standStr + ')' : ''}:</strong> ${headText}
      </div>
      ${moreBtn}
    </div>
    ${detailsHtml}
    ${staleBanner}`;
}

function autoLoadCoachBox(cacheKey, forceRegen) {
  if (COACH_LOADING[cacheKey]) return;
  COACH_LOADING[cacheKey] = true;
  setBgSyncIndicator(true, 'Coach...');
  google.script.run
    .withSuccessHandler(res => {
      COACH_LOADING[cacheKey] = false;
      if (!AUTO_COACH_RUNNING) setBgSyncIndicator(false);
      applyCoachBoxResult(res);
    })
    .withFailureHandler(() => {
      COACH_LOADING[cacheKey] = false;
      if (!AUTO_COACH_RUNNING) setBgSyncIndicator(false);
    })
    .getOrGenerateCoachBox(cacheKey, SELECTED_DATE, !!forceRegen);
}

function refreshCoachBox(cacheKey) {
  if (cacheKey === 'OVERVIEW' && STATE?.analytics?.needsCheckinGate) {
    showToast('Bitte zuerst oben kurz den Check-in speichern.');
    const el = document.getElementById('morningCheckinCard');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  setBgSyncIndicator(true, 'KI-Coach...');
  showToast('KI-Coach aktualisiert im Hintergrund...', 3000);
  google.script.run
    .withSuccessHandler(res => {
      setBgSyncIndicator(false);
      applyCoachBoxResult(res);
      showToast('KI-Coach aktualisiert ✓', 2200);
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler: ' + e.message, 6000);
    })
    .getOrGenerateCoachBox(cacheKey, SELECTED_DATE, true);
}

function refreshAmpelBox() {
  if (STATE?.analytics?.needsCheckinGate) {
    showToast('Bitte zuerst oben den Check-in speichern.');
    const el = document.getElementById('morningCheckinCard');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  setBgSyncIndicator(true, 'Ampel...');
  showToast('Ampel wird im Hintergrund neu bewertet...', 3000);
  google.script.run
    .withSuccessHandler(res => {
      setBgSyncIndicator(false);
      if (res && res.checkinStillOpen) showToast('Bitte zuerst den Check-in oben ausfüllen.');
      else if (res && res.dashboard) applyFreshState(res.dashboard, 'Ampel & Briefing aktualisiert ✓');
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler: ' + e.message, 6000);
    })
    .refreshAmpelAndOverview(SELECTED_DATE);
}

function applyCoachBoxResult(res) {
  if (!res || !STATE) return;
  if (res.dashboard) {
    applyFreshState(res.dashboard);
    return;
  }
  if (res.aiUsage) { STATE.aiUsage = res.aiUsage; renderAiUsageBar(); }
  const k = res.cacheKey, c = STATE.analytics.coaches;
  if (c.stale && c.stale[k]) c.stale[k] = { isStale: false, reason: '' };
  if (Array.isArray(c.autoRefreshQueue)) {
    c.autoRefreshQueue = c.autoRefreshQueue.filter(x => x !== k);
  }

  if (k === 'OVERVIEW') {
    c.overview = res.data; c.overviewIsFromToday = true; c.overviewPlanMismatch = false;
    if (!TAB_DIRTY.cockpit) renderOverviewCoachGateAware();
  } else if (k === 'NUTRITION') {
    c.nutrition = res.data;
    if (!TAB_DIRTY.food) renderUnifiedCoachBox('nutritionCoachBox', 'Ernährung', c.nutrition, '', 'NUTRITION');
  } else if (k === 'SPORT_Gesamt') {
    c.sportGesamt = res.data;
    if (!TAB_DIRTY.train) renderTrainingTab();
  } else if (k === 'BODY') {
    c.body = res.data;
    if (!TAB_DIRTY.bio) renderUnifiedCoachBox('bodyCoachBox', 'Körper', c.body, '', 'BODY');
  } else if (k === 'RACES') {
    c.races = res.data;
    if (!TAB_DIRTY.races) renderUnifiedCoachBox('raceCoachBox', 'Wettkämpfe', c.races, '', 'RACES');
  } else if (k === 'BLOOD') {
    c.blood = res.data; c.needsBlood = false;
    if (!TAB_DIRTY.bio) renderBloodCoachBox();
  } else if (String(k).startsWith('SPORT_')) {
    const sp = String(k).replace('SPORT_', '');
    if (c.sportNeedsAutoRefresh) c.sportNeedsAutoRefresh[sp] = false;
    if (STATE.analytics.sportStats[sp]) {
      STATE.analytics.sportStats[sp].tips = res.data;
      if (!TAB_DIRTY.train && CURRENT_SPORT_SUBTAB === sp) renderSportDetailView(sp);
    }
  }
  storeDayInCaches(STATE, true);
}

/* ==================== HAUPT-RENDERING ==================== */
function setKpiCard(cardId, deltaId, deltaObj, variantClass) {
  const c = document.getElementById(cardId), d = document.getElementById(deltaId);
  const col = (deltaObj && deltaObj.color) || 'neutral';
  const baseCls = variantClass ? `kpi-card ${variantClass}` : 'kpi-card';
  c.className = `${baseCls} ${col !== 'neutral' ? 'kpi-' + col : ''}`;
  d.className = `delta-pill d-${col}`;
  d.textContent = (deltaObj && deltaObj.deltaText) || '--';
}

function renderAmpelCards(containerId, cards) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = (cards || []).map(c => {
    let sparkHtml = '';
    if (c.sparkDual && c.sparkDual.length >= 2) {
      sparkHtml = renderDualBpSparklineSvg(c.sparkDual, c.sparkLabel || '28T');
    } else if (c.spark && c.spark.length >= 2) {
      sparkHtml = renderMiniSparklineSvg(c.spark, { status: c.status, target: c.sparkTarget, label: c.sparkLabel || '', invert: !!c.sparkInvert });
    }
    return `<div class="ref-card tone-${c.status || 'neutral'}">
      <div>
        <div class="card-title" style="margin-bottom:4px;">
          <span class="title-left">${c.title} ${c.info ? `<span class="info-icon" data-info="${c.info}">i</span>` : ''}</span>
        </div>
        <div class="ref-val">${c.value}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:3px;line-height:1.35;">${c.sub}</div>
      </div>
      ${sparkHtml}
    </div>`;
  }).join('');
}

function renderOverviewCoachGateAware() {
  const a = STATE.analytics;
  const box = document.getElementById('overviewCoachBox');
  if (!box) return;
  if (a.needsIllnessCheckinGate) {
    box.innerHTML = `<span class="ico-inline">${uiIcon('sick', 'ui-ico-xs ico-red')} <strong>Gesundheits-Update offen:</strong></span> Bestätige unten kurz deinen aktuellen Stand.`;
    return;
  }
  if (a.needsCheckinGate) {
    box.innerHTML = `<span class="ico-inline">${uiIcon('clipboard', 'ui-ico-xs')} <strong>Morgen-Check-in offen:</strong></span> Unten kurz Tagesform eintragen – danach werden Ampel & Briefing aktualisiert.`;
    return;
  }
  renderUnifiedCoachBox(
    'overviewCoachBox',
    'Übersicht',
    a.coaches.overview,
    'Tippe oben auf „KI-Coach“, um dein Tages-Briefing zu erstellen.',
    'OVERVIEW'
  );
}

function renderOptimalWindowBar() {
  const box = document.getElementById('optimalWindowBox');
  const w = STATE.analytics.optimalWindow;
  if (!box || !w) return;

  const leftPct = Math.max(0, Math.min(100, ((w.startHour - 6) / 16) * 100));
  const widthPct = Math.max(7, Math.min(100 - leftPct, ((w.endHour - w.startHour) / 16) * 100));

  let nowMarker = '';
  if (STATE.isToday) {
    const now = new Date();
    const decH = now.getHours() + now.getMinutes() / 60;
    if (decH >= 6 && decH <= 22) {
      const nowPct = ((decH - 6) / 16) * 100;
      nowMarker = `<div class="tw-now" style="left:${nowPct}%;" title="Aktuelle Uhrzeit (${currentHHMM()})"></div>`;
    }
  }

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
      <span class="title-left" style="font-size:11.5px;font-weight:700;color:var(--text);">
        ${uiIcon('clock', 'ui-ico-xs ico-muted')} Zeitfenster (${w.sportLabel}) <span class="info-icon" data-info="optimalWindow">i</span>
      </span>
      <span class="badge ${w.isRestDay || STATE.analytics.ampel === 'CHECKIN' ? 'b-beige' : 'b-green'}">${w.windowLabel}</span>
    </div>
    <div class="tw-track">
      <div class="tw-window ${w.isRestDay || STATE.analytics.ampel === 'CHECKIN' ? 'rest' : ''}" style="left:${leftPct}%;width:${widthPct}%;"></div>
      ${nowMarker}
    </div>
    <div class="tw-ticks"><span>06:00</span><span>10:00</span><span>14:00</span><span>18:00</span><span>22:00</span></div>
    <div style="font-size:11.5px;color:var(--muted);margin-top:4px;">${w.reason}</div>`;
}

function renderCockpitTab() {
  const a = STATE.analytics;
  const selLabel = fmtDateDM(STATE.selectedDate);
  const tr = a.overviewTrends || {};
  const dayOura = a.selectedDayOura;
  const rScore = (dayOura && dayOura.Readiness_Score) ? Math.round(Number(dayOura.Readiness_Score)) : 0;
  const hrvFreezeHint = Number(a.hrvExcludedSickDays || 0) > 0 ? ' · ges. Basis' : '';

  document.getElementById('kpiReadiness').innerHTML = rScore ? `${rScore}<span class="kpi-unit">/ 100</span>` : '--';
  document.getElementById('kpiSleepSub').textContent = dayOura
    ? `Schlaf: ${dayOura.Schlaf_Std ? fmtDE(dayOura.Schlaf_Std, 1) : '--'} h · HRV: ${dayOura.Avg_HRV_ms ? Math.round(Number(dayOura.Avg_HRV_ms)) : '--'} (${a.hrvDeltaPct >= 0 ? '+' : ''}${a.hrvDeltaPct} %${hrvFreezeHint})`
    : 'Schlaf: -- · HRV: --';
  document.getElementById('heroVisualReadiness').innerHTML = renderHeroRingSvg(rScore, rScore ? String(rScore) : '--', 'Score', a.kpiDeltas.readiness.color);
  document.getElementById('sparkReadiness').innerHTML = renderMiniSparklineSvg(tr.readiness, { status: a.kpiDeltas.readiness.color, target: 75, label: '14T' });
  setKpiCard('cardReadiness', 'deltaReadiness', a.kpiDeltas.readiness, 'hero-primary');

  const acwrFocus = (a.acwrFocusVal !== undefined && a.acwrFocusVal !== null) ? a.acwrFocusVal : a.acwr;
  const acwrSys = (a.acwrSystem !== undefined && a.acwrSystem !== null) ? a.acwrSystem : a.acwr;
  const acwrLeg = (a.acwrLeg !== undefined && a.acwrLeg !== null) ? a.acwrLeg : a.acwr;
  document.getElementById('kpiAcwr').textContent = fmtAcwr2(acwrFocus);
  document.getElementById('kpiVolSub').textContent = `System: ${fmtAcwr2(acwrSys)} · Beine: ${fmtAcwr2(acwrLeg)} · 7T: ${fmtDE(a.vol7.run, 1)} km`;
  document.getElementById('heroVisualAcwr').innerHTML = renderAcwrSweetspotSvg(acwrFocus, a.kpiDeltas.acwr.color);
  document.getElementById('sparkAcwr').innerHTML = renderMiniSparklineSvg(tr.acwr, { status: a.kpiDeltas.acwr.color, target: 1.30, label: '14T', invert: true });
  setKpiCard('cardAcwr', 'deltaAcwr', a.kpiDeltas.acwr, 'hero-primary');

  renderNutritionKpi();

  const lw = a.latestWeight;
  const recomp = a.bodyData?.recompSummary;
  document.getElementById('kpiWeight').innerHTML = (lw && lw.Gewicht_kg) ? `${fmtDE(lw.Gewicht_kg, 1)}<span class="kpi-unit">kg</span>` : '--';
  document.getElementById('kpiKfaSub').textContent = (recomp && recomp.shortLine)
    ? `${recomp.shortLine} · ${lw ? fmtDateDM(lw.Datum) : '--'}`
    : `KFA: ${(lw && lw.Koerperfett_Pct) ? fmtDE(lw.Koerperfett_Pct, 1) + ' %' : '--'} · ${lw ? fmtDateDM(lw.Datum) : '--'}`;
  document.getElementById('sparkWeight').innerHTML = renderMiniSparklineSvg(tr.weight, { status: a.kpiDeltas.weight.color, target: a.chartTargets?.weight || 80, label: 'Verlauf', invert: true });
  setKpiCard('cardWeight', 'deltaWeight', a.kpiDeltas.weight, 'hero-secondary');

  const lbp = a.latestBp;
  document.getElementById('kpiBp').innerHTML = (lbp && lbp.sys) ? `${lbp.sys}/${lbp.dia}<span class="kpi-unit">mmHg</span>` : '--';
  document.getElementById('kpiBpSub').textContent = lbp ? `Puls: ${lbp.pulse || '--'} bpm · ${lbp.count}× Ø (${fmtDateDM(lbp.d)})` : 'Puls: -- · Stand: --';
  document.getElementById('sparkBp').innerHTML = renderDualBpSparklineSvg(tr.bp, '28T');
  setKpiCard('cardBp', 'deltaBp', a.kpiDeltas.bp, 'hero-secondary');

  renderOverviewCoachGateAware();

  const gateStack = document.getElementById('cockpitGateStack');
  if (gateStack) gateStack.className = 'cockpit-gate-stack ' + (a.needsCheckinGate ? 'gate-open' : 'gate-done');

  const vc = document.getElementById('verdictCard');
  vc.className = `card ampel-${a.ampel}`;
  const ab = document.getElementById('ampelBadge');
  ab.textContent = a.ampel === 'GRUEN' ? 'Grün' : (a.ampel === 'GELB' ? 'Gelb' : (a.ampel === 'ROT' ? 'Rot' : (a.needsIllnessCheckinGate ? 'Gesundheits-Check' : 'Check-in offen')));
  ab.className = 'badge ' + (a.ampel === 'GRUEN' ? 'b-green' : (a.ampel === 'GELB' ? 'b-amber' : (a.ampel === 'ROT' ? 'b-red' : 'b-beige')));

  const srcTag = document.getElementById('ampelSourceTag');
  if (srcTag) {
    if (a.ampelSource === 'KI' || a.ampelSource === 'KI+Schutz') {
      srcTag.style.display = 'inline-flex';
      srcTag.textContent = a.ampelSource === 'KI' ? 'KI' : 'KI + Stopp';
    } else {
      srcTag.style.display = 'none';
    }
  }

  document.getElementById('verdictTitle').textContent = a.verdictTitle;
  document.getElementById('verdictAction').textContent = a.verdictAction;
  document.getElementById('verdictReasons').innerHTML = a.reasons.map(r => `• ${r}`).join('<br>');
  document.getElementById('weatherBadge').innerHTML = a.weather
    ? `${weatherSvgIcon(a.weather)} ${a.weather.minC}–${a.weather.maxC} °C · ${fmtDE(a.weather.regenMm, 1)} mm`
    : `${uiIcon('calendar', 'ui-ico-xs')} ${selLabel}`;

  document.getElementById('planDayLabel').textContent = STATE.isToday ? 'Heutiger Plan' : `Plan am ${selLabel}`;
  renderTodayPlanBox();
  renderOptimalWindowBar();
  renderMorningCheckinSection();
  renderDayWorkoutsOrPreCoaching();
  renderMonthCalendar();
  renderTagesformHeaderPill();
}

function renderAll() {
  if (!STATE) return;
  const selLabel = fmtDateDM(STATE.selectedDate);

  const shortSync = String(STATE.lastSync || '').replace(/^\d{2}\.\d{2}\.\d{4}\s*/, '');
  document.getElementById('syncMeta').textContent = `Stand: ${shortSync || STATE.lastSync}`;
  document.getElementById('dateDisplayLabel').textContent = STATE.isToday ? `Heute · ${selLabel}` : selLabel;
  const picker = document.getElementById('datePickerInput');
  picker.value = STATE.selectedDate; picker.max = STATE.realToday;
  document.getElementById('nextDayBtn').disabled = STATE.isToday;
  document.getElementById('todayJumpBtn').style.display = STATE.isToday ? 'none' : 'inline-block';

  renderAiUsageBar();
  renderMissedDaysBanner();

  const pb = document.getElementById('pastBanner');
  pb.style.display = STATE.isToday ? 'none' : 'flex';
  document.getElementById('pastBannerText').textContent = `Rückblick für ${selLabel}`;

  markAllTabsDirty();
  const activeTabId = getActiveTabId();
  renderTabById(activeTabId);
  triggerActiveTabCoaches(activeTabId);
}

/* ==================== ERNÄHRUNG (KCAL-HERO OBEN + 3-TAB-LOG-BOX) ==================== */
function setPortionMultiplier(val) {
  PORTION_MULT = Number(val) || 1;
  document.querySelectorAll('.mult-btn').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.mult) === PORTION_MULT);
  });
  if (STATE) renderKlassikerGrids();
}

function toggleClassicManageMode() {
  CLASSIC_MANAGE_MODE = !CLASSIC_MANAGE_MODE;
  const btn = document.getElementById('classicManageBtn');
  if (btn) btn.innerHTML = CLASSIC_MANAGE_MODE ? `${uiIcon('check', 'ui-ico-xs')} Fertig` : uiIcon('edit', 'ui-ico-xs');
  if (!CLASSIC_MANAGE_MODE) closeClassicEditor();
  if (STATE) renderKlassikerGrids();
}

function openClassicEditor(id) {
  const k = (STATE?.klassiker || []).find(x => String(x.ID) === String(id));
  document.getElementById('ceId').value = k ? k.ID : '';
  document.getElementById('ceName').value = k ? k.Name : '';
  document.getElementById('ceKcal').value = k ? Number(k.Kalorien_kcal || 0) : '';
  document.getElementById('ceProt').value = k ? Number(k.Protein_g || 0) : '';
  document.getElementById('ceCarb').value = k ? Number(k.Carbs_g || 0) : '';
  document.getElementById('ceFat').value = k ? Number(k.Fett_g || 0) : '';
  document.getElementById('ceNote').value = k ? (k.Zutaten_Beschreibung || '') : '';
  document.getElementById('classicEditorBox').style.display = 'block';
}

function closeClassicEditor() {
  const box = document.getElementById('classicEditorBox');
  if (box) box.style.display = 'none';
}

function saveClassicForm() {
  const name = document.getElementById('ceName').value.trim();
  if (!name) return showToast('Bitte Namen für den Shortcut angeben.');
  const item = {
    id: document.getElementById('ceId').value,
    name,
    kcal: Number(document.getElementById('ceKcal').value || 0),
    protein: Number(document.getElementById('ceProt').value || 0),
    carbs: Number(document.getElementById('ceCarb').value || 0),
    fat: Number(document.getElementById('ceFat').value || 0),
    notiz: document.getElementById('ceNote').value.trim()
  };
  closeClassicEditor();
  showToast('Speichere Shortcut...', 2500);
  google.script.run
    .withSuccessHandler(d => applyFreshState(d, 'Shortcut gespeichert ✓'))
    .withFailureHandler(e => showToast('Fehler: ' + e.message, 6000))
    .saveClassicMealMaster(item, SELECTED_DATE);
}

function removeClassic(id, name) {
  if (!confirm(`Shortcut „${name}“ wirklich dauerhaft entfernen?`)) return;
  showToast('Entferne Shortcut...', 2500);
  google.script.run
    .withSuccessHandler(d => applyFreshState(d, 'Shortcut entfernt.'))
    .withFailureHandler(e => showToast('Fehler: ' + e.message, 6000))
    .deleteClassicMealMaster(id, SELECTED_DATE);
}

function renderKlassikerGrids() {
  const mult = PORTION_MULT || 1;
  const mLbl = mult === 1 ? '' : ` (${String(mult).replace('.', ',')}×)`;
  const list = STATE.klassiker || [];

  const mainHtml = CLASSIC_MANAGE_MODE
    ? list.map(k => {
        const safeName = escJsArg(k.Name);
        return `<div class="preset-card-manage">
          <div>
            <div class="preset-title-clamp" title="${escHtml(k.Name)}">${escHtml(k.Name)}</div>
            <div style="font-size:10.5px;color:var(--muted);">${Math.round(Number(k.Kalorien_kcal || 0))} kcal · ${fmtDE(k.Protein_g, 0)}E/${fmtDE(k.Carbs_g, 0)}KH/${fmtDE(k.Fett_g, 0)}F</div>
          </div>
          <div class="preset-manage-row">
            <button type="button" class="btn btn-ghost btn-sm" style="flex:1;padding:4px 6px;" onclick="openClassicEditor('${k.ID}')">${uiIcon('edit', 'ui-ico-xs')}</button>
            <button type="button" class="btn btn-danger btn-sm" style="padding:4px 7px;" onclick="removeClassic('${k.ID}','${safeName}')">✕</button>
          </div>
        </div>`;
      }).join('') + `<button type="button" class="preset-btn" style="border:1px dashed var(--border-strong);align-items:center;justify-content:center;text-align:center;" onclick="openClassicEditor('')"><strong>+ Neuer Shortcut</strong></button>`
    : list.map(k => {
        const kcal = Math.round(Number(k.Kalorien_kcal || 0) * mult);
        const p = Math.round(Number(k.Protein_g || 0) * mult);
        const c = Math.round(Number(k.Carbs_g || 0) * mult);
        const f = Math.round(Number(k.Fett_g || 0) * mult);
        return `<button class="preset-btn" onclick="logClassic('${k.ID}', false)" title="${escHtml(k.Name)}">
          <div class="preset-title-clamp">+ ${escHtml(k.Name)}${mLbl}</div>
          <div style="font-size:10.5px;color:var(--muted);">${kcal} kcal · ${p}E/${c}KH/${f}F</div>
        </button>`;
      }).join('');

  const qmHtml = list.map(k => {
    const kcal = Math.round(Number(k.Kalorien_kcal || 0) * mult);
    const p = Math.round(Number(k.Protein_g || 0) * mult);
    const c = Math.round(Number(k.Carbs_g || 0) * mult);
    const f = Math.round(Number(k.Fett_g || 0) * mult);
    return `<button class="preset-btn" onclick="logClassic('${k.ID}', true)" title="${escHtml(k.Name)}">
      <div class="preset-title-clamp">+ ${escHtml(k.Name)}${mLbl}</div>
      <div style="font-size:10.5px;color:var(--muted);">${kcal} kcal · ${p}E/${c}KH/${f}F</div>
    </button>`;
  }).join('');

  const g1 = document.getElementById('klassikerGrid');
  const g2 = document.getElementById('qmKlassikerGrid');
  if (g1) g1.innerHTML = mainHtml;
  if (g2) g2.innerHTML = qmHtml;
}

function describeDeficitZone(val) {
  const v = Number(val);
  if (v <= -550) return { cls: 'b-red', text: `${v} kcal/Tag (zu starkes Defizit)` };
  if (v <= -150) return { cls: 'b-green', text: `${v} kcal/Tag (gesundes Defizit)` };
  if (v <= 150)  return { cls: 'b-beige', text: `${v > 0 ? '+' + v : v} kcal/Tag (Erhalt)` };
  if (v <= 450)  return { cls: 'b-amber', text: `+${v} kcal/Tag (Aufbau / Carboload)` };
  return { cls: 'b-red', text: `+${v} kcal/Tag (sehr hoher Überschuss)` };
}

function previewDeficitSlider(val) {
  const v = Number(val), info = describeDeficitZone(v);
  const badge = document.getElementById('deficitSliderBadge');
  badge.className = `badge ${info.cls}`;
  badge.textContent = info.text;
  if (STATE && STATE.analytics?.energyToday) {
    const estKcal = Math.max(1650, Math.round((STATE.analytics.energyToday.projectedBurn + v) / 10) * 10);
    document.getElementById('deficitSliderHint').innerHTML = `Vorschau ab ${fmtDateDM(SELECTED_DATE)}: Neues Tagesziel <strong>${estKcal} kcal</strong>.`;
  }
}

function applyDeficitSlider() {
  const val = Number(document.getElementById('deficitSlider').value);
  setBgSyncIndicator(true, 'Regler...');
  showToast(`Speichere Regler (${val > 0 ? '+' + val : val} kcal)...`, 2500);
  google.script.run.withSuccessHandler(d => { setBgSyncIndicator(false); applyFreshState(d, 'Defizit-Regler gespeichert ✓'); })
    .withFailureHandler(e => { setBgSyncIndicator(false); showToast('Fehler: ' + e.message, 6000); }).saveDeficitDelta(val, SELECTED_DATE);
}

function evaluateMicroStatusLocal(ms) {
  const val = Number(ms.value || 0);
  const target = Number(ms.target || 1);
  const pct = target > 0 ? Math.round((val / target) * 100) : 0;
  ms.pct = pct;
  ms.barPct = Math.min(100, pct);
  ms.isOverLimit = false;
  ms.overText = '';
  if (ms.redMax !== null && ms.redMax !== undefined && val > Number(ms.redMax)) {
    ms.status = 'high_red'; ms.isOverLimit = true; ms.overText = `Über Limit (${fmtDE(ms.redMax, 0)} ${ms.unit})`;
  } else if (ms.warnMax !== null && ms.warnMax !== undefined && val > Number(ms.warnMax)) {
    ms.status = 'high_amber'; ms.isOverLimit = true; ms.overText = `Hoch (Limit ${fmtDE(ms.redMax || ms.warnMax, 0)} ${ms.unit})`;
  } else {
    ms.status = pct >= 85 ? 'green' : (pct >= 45 ? 'amber' : 'red');
  }
}

function recomputeLocalNutrition(kcalDelta = 0, pDelta = 0, cDelta = 0, fDelta = 0) {
  const food = STATE.foodToday || [];
  const a = STATE.analytics;
  const algaeId = String(a.algaeOilId || '');
  const nutId = String(a.brazilNutId || '');
  const algaeRout = algaeId ? (STATE.routines || []).find(r => String(r.ID) === algaeId) : null;
  const nutRout = nutId ? (STATE.routines || []).find(r => String(r.ID) === nutId) : null;
  const algaeActive = !!(algaeRout && algaeRout.doneToday);
  const nutActive = !!(nutRout && nutRout.doneToday);
  a.algaeOilActiveToday = algaeActive;
  a.brazilNutActiveToday = nutActive;

  const algaeKcal = Number(a.algaeOilKcal || 70);
  const algaeFat = Number(a.algaeOilFatG || 8);
  const nutKcal = Number(a.brazilNutKcal || 33);
  const nutP = Number(a.brazilNutProteinG || 0.7);
  const nutC = Number(a.brazilNutCarbsG || 0.6);
  const nutF = Number(a.brazilNutFatG || 3.3);

  const baseKcal = (algaeActive ? algaeKcal : 0) + (nutActive ? nutKcal : 0);
  const m = food.reduce((acc, r) => ({
    kcal: acc.kcal + Number(r.Kalorien_kcal || 0), protein: acc.protein + Number(r.Protein_g || 0),
    carbs: acc.carbs + Number(r.Carbs_g || 0), fat: acc.fat + Number(r.Fett_g || 0), fiber: acc.fiber + Number(r.Ballaststoffe_g || 0)
  }), {
    kcal: baseKcal,
    protein: nutActive ? nutP : 0,
    carbs: nutActive ? nutC : 0,
    fat: (algaeActive ? algaeFat : 0) + (nutActive ? nutF : 0),
    fiber: 0
  });
  STATE.macrosToday = m;
  a.macrosToday = m;

  if (a.overviewTrends?.nutrition && a.overviewTrends.nutrition.length) {
    a.overviewTrends.nutrition[a.overviewTrends.nutrition.length - 1].v = Math.round(m.kcal);
  }

  const wn = a.weekNut;
  if (wn && (kcalDelta || pDelta || cDelta || fDelta)) {
    wn.eatenKcal = Math.max(0, Math.round(wn.eatenKcal + kcalDelta));
    wn.eatenP = Math.max(0, Math.round(wn.eatenP + pDelta));
    wn.eatenC = Math.max(0, Math.round(wn.eatenC + cDelta));
    wn.eatenF = Math.max(0, Math.round(wn.eatenF + fDelta));
  }

  const activeDay = a.energyToday.dayType;
  const totals = {};
  (a.microsStatus || []).forEach(ms => { totals[ms.key] = 0; });
  food.forEach(f => { if (f.mikros) Object.keys(totals).forEach(k => { if (Number(f.mikros[k]) > 0) totals[k] += Number(f.mikros[k]); }); });
  (STATE.routines || []).forEach(r => {
    if (!r.doneToday) return;
    if (String(r.ID) === 'SUP9' && activeDay === 'C') totals['magnesium_mg'] = (totals['magnesium_mg'] || 0) + 150;
    else if (r.mikros) Object.keys(totals).forEach(k => { if (Number(r.mikros[k]) > 0) totals[k] += Number(r.mikros[k]); });
  });
  (a.microsStatus || []).forEach(ms => {
    ms.value = Math.round((totals[ms.key] || 0) * 10) / 10;
    evaluateMicroStatusLocal(ms);
  });

  const e = a.energyToday;
  const kcalOpen = Math.round(e.targetKcal - m.kcal);
  const protOpen = Math.max(0, Math.round(e.targetProtein - m.protein));
  a.kpiDeltas.nutrition = {
    color: m.kcal <= baseKcal + 5 ? 'neutral' : ((m.kcal >= e.targetMin && m.kcal <= e.targetMax + 100) ? 'green' : (m.kcal > e.targetMax + 250 ? 'red' : 'amber')),
    deltaText: kcalOpen >= 0 ? `Noch ${kcalOpen} kcal | ${protOpen} g E` : `+${Math.abs(kcalOpen)} kcal über Ziel`
  };

  if (a.coaches?.stale) {
    a.coaches.stale.NUTRITION = { isStale: true, reason: 'Mahlzeiten wurden soeben geändert.' };
  }
  storeDayInCaches(STATE, true);
  markOtherDaysStale(SELECTED_DATE);
}

function renderNutritionKpi() {
  const a = STATE.analytics, m = STATE.macrosToday, e = a.energyToday;
  const eaten = Math.round(m.kcal);
  const pct = e.targetKcal > 0 ? Math.round((eaten / e.targetKcal) * 100) : 0;

  document.getElementById('kpiDayTag').textContent = e.isIllnessMaintenance ? `Tag ${e.dayType} · Erhalt` : `Tag ${e.dayType}`;
  document.getElementById('kpiKcal').innerHTML = `${eaten}<span class="kpi-unit">kcal</span>`;
  document.getElementById('kpiMacroSub').textContent = `E: ${Math.round(m.protein)} g · KH: ${Math.round(m.carbs)} g · F: ${Math.round(m.fat)} g`;
  document.getElementById('heroVisualNutrition').innerHTML = renderHeroRingSvg(Math.min(100, pct), `${pct}%`, 'Ziel', a.kpiDeltas.nutrition.color);
  document.getElementById('sparkNutrition').innerHTML = renderMiniSparklineSvg(a.overviewTrends?.nutrition || [], {
    status: a.kpiDeltas.nutrition.color, target: e.targetKcal, label: '7T'
  });
  setKpiCard('cardNutrition', 'deltaNutrition', a.kpiDeltas.nutrition, 'hero-primary');
}

function renderNutritionDashboard() {
  const a = STATE.analytics, e = a.energyToday, w = a.weekNut, m = STATE.macrosToday;
  const th = getChartTheme();
  const selLabel = fmtDateDM(STATE.selectedDate);

  // 1. KCAL-HERO GANZ OBEN
  const eaten = Math.round(m.kcal);
  const openKcal = Math.round(e.targetKcal - m.kcal);
  const openProt = Math.max(0, Math.round(e.targetProtein - m.protein));
  const pct = e.targetKcal > 0 ? Math.round((eaten / e.targetKcal) * 100) : 0;

  document.getElementById('nutHeroEaten').textContent = String(eaten);
  document.getElementById('nutHeroTarget').textContent = String(e.targetKcal);
  document.getElementById('nutHeroBurnSub').textContent = `Verbr. ~${e.projectedBurn}`;
  const openBox = document.getElementById('nutHeroOpenBox');
  const openLbl = document.getElementById('nutHeroOpenLbl');
  const openVal = document.getElementById('nutHeroOpen');
  if (openKcal >= 0) {
    openBox.className = 'nut-stat-box is-open';
    openLbl.textContent = 'Noch offen';
    openVal.textContent = String(openKcal);
  } else {
    openBox.className = 'nut-stat-box is-over';
    openLbl.textContent = 'Über Ziel';
    openVal.textContent = `+${Math.abs(openKcal)}`;
  }
  document.getElementById('nutHeroProtOpenSub').textContent = openProt > 0 ? `${openProt} g E offen` : 'Eiweiß-Ziel ✓';
  document.getElementById('nutHeroRingSlot').innerHTML = renderHeroRingSvg(Math.min(100, pct), `${pct}%`, 'Ziel', a.kpiDeltas.nutrition.color);

  const renderMacroSet = (arr, clickable) => arr.map(mc => {
    const rawPct = Math.round((mc.val / (mc.target || 1)) * 100);
    const barPct = Math.min(100, rawPct);
    const col = mc.forceCol || (rawPct > 115 ? th.red : (rawPct >= 85 ? th.green : th.amber));
    const pctStyle = rawPct > 115 ? 'color:var(--red);font-weight:700;' : '';
    const clickAttr = clickable ? `onclick="openNutrientModal('macro','${mc.key}','${mc.label}','${mc.unit}',${mc.target})" title="Antippen für Quellen"` : '';
    return `<div class="micro-card ${clickable ? 'clickable' : ''}" ${clickAttr}>
      <div style="display:flex;justify-content:space-between;font-size:11.5px;gap:4px;"><strong>${mc.label}${clickable ? ' ↗' : ''}</strong><span style="white-space:nowrap;">${mc.val} ${mc.unit}</span></div>
      <div class="bar-bg"><div class="bar-fill" style="width:${barPct}%;background:${col};"></div></div>
      <div style="font-size:10px;color:var(--muted);margin-top:3px;">${mc.sub} <span style="${pctStyle}">(${rawPct} %)</span></div>
    </div>`;
  }).join('');

  document.getElementById('macroTodayGrid').innerHTML = renderMacroSet([
    { key: 'protein', label: 'Eiweiß', val: Math.round(m.protein), target: e.targetProtein, unit: 'g', sub: `Ziel ${e.targetProtein} g` },
    { key: 'carbs',   label: 'KH',     val: Math.round(m.carbs),   target: e.targetCarbs,   unit: 'g', sub: `Ziel ${e.targetCarbs} g` },
    { key: 'fat',     label: 'Fett',   val: Math.round(m.fat),     target: e.targetFat,     unit: 'g', sub: `Ziel ${e.targetFat} g` }
  ], true);

  document.getElementById('weekNutHeading').textContent = `Wochenziel · ${w.kwLabel} (Tag ${w.daysElapsed}/7)`;
  const wSwitchBtn = document.getElementById('weekNutSwitchBtn');
  if (wSwitchBtn) wSwitchBtn.textContent = `${w.kwLabel} (${w.daysElapsed}/7)`;

  const expectedPct = Math.round((w.daysElapsed / 7) * 100);
  const weekColor = (val, target) => {
    const p = Math.round((val / (target || 1)) * 100);
    return p > expectedPct + 18 ? th.red : (p >= expectedPct - 18 ? th.green : th.amber);
  };
  document.getElementById('macroWeekGrid').innerHTML = renderMacroSet([
    { label: 'Kcal',   val: w.eatenKcal, target: w.targetKcal, unit: 'kcal', sub: `7T: ${w.targetKcal}`,   forceCol: weekColor(w.eatenKcal, w.targetKcal) },
    { label: 'Eiweiß', val: w.eatenP,    target: w.targetP,    unit: 'g',    sub: `7T: ${w.targetP} g`,    forceCol: weekColor(w.eatenP, w.targetP) },
    { label: 'KH',     val: w.eatenC,    target: w.targetC,    unit: 'g',    sub: `7T: ${w.targetC} g`,    forceCol: weekColor(w.eatenC, w.targetC) },
    { label: 'Fett',   val: w.eatenF,    target: w.targetF,    unit: 'g',    sub: `7T: ${w.targetF} g`,    forceCol: weekColor(w.eatenF, w.targetF) }
  ], false);

  document.getElementById('foodDateBadge').textContent = STATE.isToday ? `Heute · ${selLabel}` : selLabel;
  document.getElementById('foodLogHeading').textContent = `Gegessen am ${selLabel}`;
  const cntBadge = document.getElementById('foodLogCountBadge');
  if (cntBadge) cntBadge.textContent = String((STATE.foodToday || []).length);

  document.getElementById('autoDayTypeBadge').innerHTML = e.isIllnessMaintenance
    ? `${uiIcon('sick', 'ui-ico-xs')} Erhalt · Tag ${e.dayType}`
    : `Tag ${e.dayType}`;

  renderUnifiedCoachBox(
    'nutritionCoachBox',
    'Ernährung',
    a.coaches.nutrition,
    'Tippe oben auf „Aktualisieren“, um deinen Ernährungsstand analysieren zu lassen.',
    'NUTRITION'
  );

  renderKlassikerGrids();

  const regDeltaStr = `${a.currentDeficitDelta > 0 ? '+' : ''}${a.currentDeficitDelta} kcal/Tag`;
  const sumEl = document.getElementById('nutSettingsSummary');
  if (sumEl) {
    sumEl.textContent = e.isIllnessMaintenance
      ? `Aktiv: 0 kcal Erhalt · Regler: ${regDeltaStr} · Basis: ${e.restMaintenance} kcal`
      : `Regler: ${regDeltaStr} · Basis: ${e.restMaintenance} kcal · Tag A/B/C`;
  }

  document.getElementById('deficitSlider').value = a.currentDeficitDelta;
  const zInfo = describeDeficitZone(a.currentDeficitDelta);
  const sBadge = document.getElementById('deficitSliderBadge');
  sBadge.className = `badge ${zInfo.cls}`;
  sBadge.textContent = zInfo.text;
  document.getElementById('deficitSliderHint').textContent =
    `Regler ab ${selLabel}: ${regDeltaStr} · 7T-Delta (${w.kwLabel}): ${w.projectedWeekDelta > 0 ? '+' : ''}${w.projectedWeekDelta} kcal`;

  const tpBox = document.getElementById('tomorrowPreviewBox');
  if (tpBox && a.tomorrowPreview) {
    const tp = a.tomorrowPreview;
    tpBox.style.display = 'block';
    const planStr = tp.plans && tp.plans.length ? tp.plans.join(' + ') : 'Ruhetag';
    if (tp.isIllnessPending) {
      tpBox.className = 'tomorrow-preview-bar illness-hold';
      tpBox.innerHTML = `<span class="ico-inline">${uiIcon('sick', 'ui-ico-xs')} <strong>Morgen (${fmtDateDM(tp.datum)}):</strong></span> Unter Vorbehalt (${escHtml(planStr)}).`;
    } else {
      tpBox.className = 'tomorrow-preview-bar' + (tp.dayType === 'C' ? ' carbload' : '');
      tpBox.innerHTML = `<span class="ico-inline">${uiIcon('calendar', 'ui-ico-xs')} <strong>Morgen (${fmtDateDM(tp.datum)} · Tag ${tp.dayType} · ~${tp.targetKcal} kcal):</strong></span> ${escHtml(planStr)}`;
    }
  }

  const autoParts = [];
  if (a.algaeOilActiveToday) autoParts.push(`Algenöl (+${a.algaeOilKcal})`);
  if (a.brazilNutActiveToday) autoParts.push(`1 Paranuss (+${a.brazilNutKcal})`);
  const autoNote = autoParts.length ? ` · inkl. ${autoParts.join(' & ')}` : '';
  const deltaExplain = e.isIllnessMaintenance
    ? `± 0 kcal (Genesungs-Erhalt)`
    : `${e.deficitDelta >= 0 ? '+ ' + e.deficitDelta : '− ' + Math.abs(e.deficitDelta)} kcal Regler`;
  document.getElementById('energyExplainLine').innerHTML =
    `<strong>${e.burnSource}:</strong> ~${e.projectedBurn} kcal (Alltagsschritte: ${e.steps || '--'} vs. Ø ${e.avgSteps}) ${deltaExplain} = <strong>${e.targetKcal} kcal</strong>${autoNote}`;

  const phBox = document.getElementById('prevDayHintBox');
  if (a.prevDayHint) {
    const ph = a.prevDayHint;
    const balSigned = ph.realDeficit > 0 ? `+${ph.realDeficit}` : String(ph.realDeficit);
    phBox.style.display = 'block';
    phBox.innerHTML = `<strong>Vortag (${fmtDateDM(ph.datum)}):</strong> ${ph.eatenKcal} kcal (${ph.eatenP} g E · ${ph.balanceLabel} ${balSigned} kcal) — ${ph.tip}`;
  } else {
    phBox.style.display = 'none';
  }

  const rcBox = document.getElementById('deficitRealityBox');
  if (rcBox && a.deficitRealityCheck) {
    const rc = a.deficitRealityCheck;
    const theoSigned = `${rc.theoKg > 0 ? '+' : ''}${fmtDE(rc.theoKg, 2)}`;
    const actSigned = rc.actualKg !== null ? `${rc.actualKg > 0 ? '+' : ''}${fmtDE(rc.actualKg, 2)}` : '';
    rcBox.style.display = 'block';
    rcBox.innerHTML = `<span class="ico-inline">${uiIcon('scale', 'ui-ico-xs')} <strong>Realitäts-Check (${rc.loggedDays} Tage):</strong></span> Ø ${rc.avgDailyDelta > 0 ? '+' : ''}${rc.avgDailyDelta} kcal/T (≈ <strong>${theoSigned} kg</strong>)${rc.actualKg !== null ? ` vs. Waage <strong>${actSigned} kg</strong>` : ''}. ${rc.verdict}`;
  } else if (rcBox) {
    rcBox.style.display = 'none';
  }

  const sortedFood = [...(STATE.foodToday || [])].sort((x, y) => String(y.uhrzeit || '').localeCompare(String(x.uhrzeit || '')));
  const autoRowsHtml = [
    a.algaeOilActiveToday
      ? `<div class="list-item" style="opacity:0.82;"><div style="min-width:0;flex:1;"><div class="ico-inline" style="font-weight:600;font-size:12px;">${uiIcon('droplet', 'ui-ico-xs ico-muted')} Algenöl (Auto)</div><div style="font-size:10.5px;color:var(--muted);">${a.algaeOilKcal} kcal · ${a.algaeOilFatG} g F</div></div><span class="badge b-beige">Auto</span></div>`
      : '',
    a.brazilNutActiveToday
      ? `<div class="list-item" style="opacity:0.82;"><div style="min-width:0;flex:1;"><div class="ico-inline" style="font-weight:600;font-size:12px;">${uiIcon('leaf', 'ui-ico-xs ico-muted')} 1 Paranuss (Auto)</div><div style="font-size:10.5px;color:var(--muted);">${a.brazilNutKcal} kcal · 80 µg Selen</div></div><span class="badge b-beige">Auto</span></div>`
      : ''
  ].join('');

  const mealRowsHtml = sortedFood.map(f => {
    const origIdx = STATE.foodToday.indexOf(f);
    return `<div class="list-item">
      <div style="min-width:0;flex:1;">
        <div style="font-weight:600;font-size:12.5px;"><span class="badge b-beige" style="margin-right:4px;">${f.uhrzeit || '--:--'}</span>${escHtml(f.Mahlzeit)}</div>
        <div style="font-size:10.5px;color:var(--muted);">${Math.round(Number(f.Kalorien_kcal || 0))} kcal · ${fmtDE(f.Protein_g, 0)}E/${fmtDE(f.Carbs_g, 0)}KH/${fmtDE(f.Fett_g, 0)}F</div>
      </div>
      <button class="btn btn-danger btn-sm" onclick="delMeal(${origIdx})" title="Löschen">✕</button>
    </div>`;
  }).join('');

  document.getElementById('foodLogList').innerHTML = (mealRowsHtml || autoRowsHtml)
    ? (mealRowsHtml + autoRowsHtml)
    : '<div style="font-size:12.5px;color:var(--muted);">Heute noch nichts geloggt.</div>';

  document.getElementById('baseMaintInput').value = e.restMaintenance || 2200;
  document.getElementById('nutTargetInputs').innerHTML = (a.nutTargetsAll || []).map(row => `
    <div class="nut-target-row">
      <strong style="font-size:12px;">Tag ${row.Tag_Typ}</strong>
      <input type="text" id="nt_bez_${row.Tag_Typ}" value="${escHtml(row.Bezeichnung)}" style="margin:0;font-size:12px;">
      <input type="number" id="nt_p_${row.Tag_Typ}" value="${row.Protein_g}" title="Eiweiß (g)" style="margin:0;font-size:12px;">
      <input type="number" id="nt_f_${row.Tag_Typ}" value="${row.Fett_g}" title="Fett (g)" style="margin:0;font-size:12px;">
    </div>`).join('');

  renderMicrosGrid();
  document.getElementById('gutHistory').innerHTML = STATE.gutLogs.map(g => `
    <div class="list-item"><div style="font-size:12px;min-width:0;flex:1;"><strong>${fmtDateDM(g.Datum)}</strong> · ${g.Carbs_Pro_Std_g} g/Std · ${escHtml(g.Notiz)}</div><span class="badge ${g.Magen_Skala_1_5 >= 4 ? 'b-green' : 'b-amber'}">${g.Magen_Skala_1_5}/5</span></div>`).join('');
}

function renderMicrosGrid() {
  const list = STATE.analytics.microsStatus || [];
  const th = getChartTheme();
  const prio = { high_red: 0, high_amber: 1, red: 2, amber: 3, green: 4 };
  const openMicros = list.filter(ms => ms.status !== 'green').sort((a, b) => (prio[a.status] ?? 9) - (prio[b.status] ?? 9));
  const okMicros = list.filter(ms => ms.status === 'green');
  const overMicros = openMicros.filter(ms => ms.isOverLimit);

  const pillEl = document.getElementById('microsSummaryPill');
  if (pillEl) {
    if (openMicros.length === 0) {
      pillEl.className = 'badge b-green';
      pillEl.innerHTML = `${uiIcon('check', 'ui-ico-xs')} ${okMicros.length}/${list.length} im Ziel`;
    } else if (overMicros.length > 0) {
      const topOver = overMicros[0];
      pillEl.className = 'badge ' + (topOver.status === 'high_red' ? 'b-red' : 'b-amber');
      pillEl.innerHTML = `${uiIcon('warn', 'ui-ico-xs')} Limit: ${topOver.label.split(' ')[0]} ${topOver.pct} %`;
    } else {
      const lowest = [...openMicros].sort((a, b) => a.pct - b.pct)[0];
      pillEl.className = 'badge ' + (openMicros.some(m => m.status === 'red') ? 'b-red' : 'b-amber');
      pillEl.textContent = `${okMicros.length}/${list.length} · Offen: ${lowest.label.split(' ')[0]} ${lowest.pct} %`;
    }
  }

  const renderTile = ms => {
    const isRed = ms.status === 'red' || ms.status === 'high_red';
    const isAmb = ms.status === 'amber' || ms.status === 'high_amber';
    const col = isRed ? th.red : (isAmb ? th.amber : th.green);
    const badgeCls = isRed ? 'b-red' : (isAmb ? 'b-amber' : 'b-green');
    const cardOverCls = ms.status === 'high_red' ? 'over-red' : (ms.status === 'high_amber' ? 'over-amber' : '');
    const barW = ms.barPct !== undefined ? ms.barPct : Math.min(100, ms.pct);
    const overLine = ms.overText ? `<div style="font-size:10px;font-weight:700;color:${ms.status === 'high_red' ? 'var(--red)' : 'var(--amber)'};margin-top:2px;">${uiIcon('warn', 'ui-ico-xs')} ${escHtml(ms.overText)}</div>` : '';

    return `<div class="micro-card clickable ${cardOverCls}" onclick="openNutrientModal('micro','${ms.key}','${ms.label}','${ms.unit}',${ms.target})">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;gap:4px;"><strong>${ms.label}</strong><span class="badge ${badgeCls}">${ms.pct} %</span></div>
      <div class="bar-bg"><div class="bar-fill" style="width:${barW}%;background:${col};"></div></div>
      <div style="font-size:10px;color:var(--muted);margin-top:3px;">${fmtDE(ms.value, 1)} / ${fmtDE(ms.target, 1)} ${ms.unit}</div>
      ${overLine}
    </div>`;
  };

  let shown = [], hiddenCount = 0;
  if (UI_EXPAND.micros || openMicros.length >= 6) {
    shown = [...openMicros, ...okMicros];
  } else if (openMicros.length > 0) {
    shown = [...openMicros];
    hiddenCount = okMicros.length;
  } else {
    shown = okMicros.slice(0, 3);
    hiddenCount = Math.max(0, okMicros.length - 3);
  }

  let html = shown.map(renderTile).join('');
  if (okMicros.length > 0 && openMicros.length < 6) {
    const toggleLabel = UI_EXPAND.micros ? '▲ Grüne Mikros einklappen' : `+ ${hiddenCount} weitere Mikros im Ziel anzeigen`;
    html += `<button type="button" class="expand-toggle-btn" style="grid-column:1 / -1;margin-top:2px;" onclick="toggleExpandList('micros')">${toggleLabel}</button>`;
  }

  document.getElementById('microsGrid').innerHTML = html;
}

function openNutrientModal(kind, key, label, unit, targetVal) {
  if (!STATE) return;
  const th = getChartTheme();
  const sources = [];
  const food = STATE.foodToday || [];
  const a = STATE.analytics;
  const activeDay = a.energyToday.dayType;

  if (kind === 'macro') {
    const colMap = { kcal: 'Kalorien_kcal', protein: 'Protein_g', carbs: 'Carbs_g', fat: 'Fett_g' };
    const field = colMap[key];
    food.forEach(f => {
      sources.push({ name: f.Mahlzeit, meta: (f.uhrzeit || '--:--') + ' Uhr · Mahlzeit', val: Math.round(Number(f[field] || 0) * 10) / 10, ico: 'utensils' });
    });
    if (a.algaeOilActiveToday && (key === 'kcal' || key === 'fat')) {
      sources.push({ name: 'Algenöl (2/3 EL)', meta: 'Auto-Supplement', val: key === 'kcal' ? Number(a.algaeOilKcal || 70) : Number(a.algaeOilFatG || 8), ico: 'droplet' });
    }
    if (a.brazilNutActiveToday) {
      const mapNut = { kcal: Number(a.brazilNutKcal || 33), protein: Number(a.brazilNutProteinG || 0.7), carbs: Number(a.brazilNutCarbsG || 0.6), fat: Number(a.brazilNutFatG || 3.3) };
      if (mapNut[key] > 0) sources.push({ name: '1 Paranuss (~5 g)', meta: 'Auto-Supplement', val: mapNut[key], ico: 'leaf' });
    }
  } else {
    food.forEach(f => {
      sources.push({ name: f.Mahlzeit, meta: (f.uhrzeit || '--:--') + ' Uhr · Mahlzeit', val: Math.round(Number((f.mikros && f.mikros[key]) || 0) * 10) / 10, ico: 'utensils' });
    });
    (STATE.routines || []).forEach(r => {
      if (!r.doneToday || r.Kategorie !== 'Supplement') return;
      let val = Number((r.mikros && r.mikros[key]) || 0);
      if (String(r.ID) === 'SUP9' && key === 'magnesium_mg' && activeDay === 'C') val = 150;
      val = Math.round(val * 10) / 10;
      if (val > 0) sources.push({ name: r.Name, meta: 'Supplement', val, ico: String(r.ID) === String(a.brazilNutId || '') ? 'leaf' : 'pill' });
    });
  }

  sources.sort((x, y) => y.val - x.val);
  const total = Math.round(sources.reduce((s, x) => s + x.val, 0) * 10) / 10;
  const pctTarget = targetVal > 0 ? Math.round((total / targetVal) * 100) : 0;
  const msObj = kind === 'micro' ? (a.microsStatus || []).find(x => x.key === key) : null;
  const limitNote = (msObj && msObj.redMax) ? ` · Limit (UL): <strong>${fmtDE(msObj.redMax, 0)} ${unit}</strong>` : '';

  document.getElementById('nmTitle').textContent = `${label} · ${fmtDateDM(SELECTED_DATE)}`;
  document.getElementById('nmSummary').innerHTML = `Gesamt: <strong>${fmtDE(total, 1)} ${unit}</strong> von <strong>${fmtDE(targetVal, 1)} ${unit}</strong> (${pctTarget} %)${limitNote}`;

  const nonZero = sources.filter(s => s.val > 0);
  const zeroList = sources.filter(s => s.val <= 0);

  let html = nonZero.length ? nonZero.map(s => {
    const share = total > 0 ? Math.round((s.val / total) * 100) : 0;
    const barCol = share >= 40 ? th.red : (share >= 20 ? th.amber : th.ink);
    return `<div class="list-item" style="display:block;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
        <div style="min-width:0;flex:1;"><strong class="ico-inline" style="font-size:12.5px;">${uiIcon(s.ico, 'ui-ico-xs ico-muted')} ${escHtml(s.name)}</strong><div style="font-size:10.5px;color:var(--muted);">${s.meta}</div></div>
        <div style="text-align:right;white-space:nowrap;"><strong>${fmtDE(s.val, 1)} ${unit}</strong> <span class="badge b-beige">${share} %</span></div>
      </div>
      <div class="bar-bg" style="height:5.5px;"><div class="bar-fill" style="width:${share}%;background:${barCol};"></div></div>
    </div>`;
  }).join('') : '<div style="font-size:12.5px;color:var(--muted);padding:8px 0;">Heute noch keine Quellen geloggt.</div>';

  if (zeroList.length) {
    html += `<div style="margin-top:9px;padding-top:7px;border-top:1px dashed var(--border);font-size:11px;color:var(--muted);"><strong>Ohne Anteil:</strong> ${zeroList.map(z => escHtml(z.name)).join(', ')}</div>`;
  }

  document.getElementById('nmBody').innerHTML = html;
  document.getElementById('nutrientModal').style.display = 'flex';
}

function closeNutrientModal() { document.getElementById('nutrientModal').style.display = 'none'; }

function saveNutSettings() {
  const baseVal = Number(document.getElementById('baseMaintInput').value || 2200);
  const arr = (STATE.analytics.nutTargetsAll || []).map(r => ({
    Tag_Typ: r.Tag_Typ, Bezeichnung: document.getElementById('nt_bez_' + r.Tag_Typ).value,
    Kcal_Min: r.Kcal_Min, Kcal_Max: r.Kcal_Max,
    Protein_g: document.getElementById('nt_p_' + r.Tag_Typ).value, Carbs_g: r.Carbs_g,
    Fett_g: document.getElementById('nt_f_' + r.Tag_Typ).value, Fokus: r.Fokus
  }));
  showToast('Speichere Ernährungs-Ziele...', 2500);
  google.script.run.withSuccessHandler(d => applyFreshState(d, 'Ernährungs-Ziele aktualisiert ✓')).saveNutritionSettings(baseVal, arr, SELECTED_DATE);
}

function renderRoutineLists() {
  const supps = (STATE.routines || []).filter(r => r.Kategorie === 'Supplement');
  const a = STATE.analytics;
  const algaeId = String(a.algaeOilId || '');
  const nutId = String(a.brazilNutId || '');
  const listEl = document.getElementById('suppsList');
  const hintEl = document.getElementById('suppsScrollHint');
  if (!listEl) return;

  const activeCount = supps.filter(s => s.doneToday).length;
  if (hintEl) hintEl.textContent = supps.length > 3 ? `↓ Scrollen für alle ${supps.length} Supplements (${activeCount} aktiv)` : '';

  listEl.innerHTML = supps.map(r => {
    const isAlgae = algaeId && String(r.ID) === algaeId;
    const isNut = nutId && String(r.ID) === nutId;
    return `<div class="list-item">
      <div style="cursor:pointer;flex:1;min-width:0;" onclick="toggleRoutineOptimistic('${r.ID}')">
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
          <strong style="font-size:12.5px;${!r.doneToday ? 'text-decoration:line-through;color:var(--muted);' : ''}">${escHtml(r.Name)}</strong>
          ${isAlgae ? `<span class="badge b-green" style="font-size:9.5px;">+${a.algaeOilKcal} kcal</span>` : ''}
          ${isNut ? `<span class="badge b-green" style="font-size:9.5px;">+${a.brazilNutKcal} kcal</span>` : ''}
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:1px;">${escHtml(r.Dosis_Detail)} · ${escHtml(r.Timing)}</div>
      </div>
      <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
        <button class="btn btn-ghost btn-sm" onclick="openSuppEditor('${r.ID}')">${uiIcon('edit', 'ui-ico-xs')}</button>
        <button class="btn btn-danger btn-sm" onclick="removeSupp('${r.ID}','${escJsArg(r.Name)}')">✕</button>
        <div class="check-circle ${r.doneToday ? 'done' : ''}" style="cursor:pointer;" onclick="toggleRoutineOptimistic('${r.ID}')">${r.doneToday ? '✓' : ''}</div>
      </div>
    </div>`;
  }).join('');
}

function toggleRoutineOptimistic(id) {
  const r = STATE.routines.find(x => String(x.ID) === String(id));
  if (!r) return;
  const a = STATE.analytics;
  const wasDone = r.doneToday;
  r.doneToday = !wasDone;
  const sign = r.doneToday ? 1 : -1;

  let kDelta = 0, pDelta = 0, cDelta = 0, fDelta = 0;
  if (String(r.ID) === String(a.algaeOilId || '')) {
    kDelta = sign * Number(a.algaeOilKcal || 70); fDelta = sign * Number(a.algaeOilFatG || 8);
  } else if (String(r.ID) === String(a.brazilNutId || '')) {
    kDelta = sign * Number(a.brazilNutKcal || 33); pDelta = sign * Number(a.brazilNutProteinG || 0.7);
    cDelta = sign * Number(a.brazilNutCarbsG || 0.6); fDelta = sign * Number(a.brazilNutFatG || 3.3);
  }

  recomputeLocalNutrition(kDelta, pDelta, cDelta, fDelta);
  renderRoutineLists();
  renderNutritionKpi();
  renderNutritionDashboard();

  google.script.run
    .withFailureHandler(e => {
      r.doneToday = wasDone;
      recomputeLocalNutrition(-kDelta, -pDelta, -cDelta, -fDelta);
      renderRoutineLists(); renderNutritionKpi(); renderNutritionDashboard();
      showToast('Fehler: ' + e.message);
    })
    .toggleRoutineTodayFast(r.ID, r.Name, r.Kategorie, SELECTED_DATE, r.doneToday);
}

function activateAllSupps() {
  const a = STATE.analytics;
  const algaeR = a.algaeOilId ? STATE.routines.find(r => String(r.ID) === String(a.algaeOilId)) : null;
  const nutR = a.brazilNutId ? STATE.routines.find(r => String(r.ID) === String(a.brazilNutId)) : null;
  const algaeWasOff = !!(algaeR && !algaeR.doneToday);
  const nutWasOff = !!(nutR && !nutR.doneToday);

  STATE.routines.forEach(r => { if (r.Kategorie === 'Supplement') r.doneToday = true; });
  recomputeLocalNutrition(
    (algaeWasOff ? Number(a.algaeOilKcal || 70) : 0) + (nutWasOff ? Number(a.brazilNutKcal || 33) : 0),
    nutWasOff ? Number(a.brazilNutProteinG || 0.7) : 0,
    nutWasOff ? Number(a.brazilNutCarbsG || 0.6) : 0,
    (algaeWasOff ? Number(a.algaeOilFatG || 8) : 0) + (nutWasOff ? Number(a.brazilNutFatG || 3.3) : 0)
  );
  renderRoutineLists(); renderNutritionKpi(); renderNutritionDashboard();
  showToast('Alle Supplements aktiv ✓', 1600);
  google.script.run.activateAllAutoSuppsFast(SELECTED_DATE);
}

function openSuppEditor(id) {
  document.getElementById('suppEditorBox').style.display = 'block';
  const r = id ? STATE.routines.find(x => String(x.ID) === String(id)) : null;
  document.getElementById('seId').value = r ? r.ID : '';
  document.getElementById('seName').value = r ? r.Name : '';
  document.getElementById('seDosis').value = r ? r.Dosis_Detail : '';
  document.getElementById('seTiming').value = r ? r.Timing : 'Täglich morgens';
  document.getElementById('seZweck').value = r ? (r.Zweck || '') : '';
  document.getElementById('seAuto').checked = r ? !!r.isAuto : true;
}

function saveSuppForm() {
  const name = document.getElementById('seName').value.trim();
  if (!name) return showToast('Bitte Namen angeben.');
  const existing = STATE.routines.find(x => String(x.ID) === document.getElementById('seId').value);
  document.getElementById('suppEditorBox').style.display = 'none';
  google.script.run.withSuccessHandler(d => applyFreshState(d, 'Supplement gespeichert ✓'))
    .saveSupplementMaster({ id: document.getElementById('seId').value, name, dosis: document.getElementById('seDosis').value.trim(), timing: document.getElementById('seTiming').value.trim(), zweck: document.getElementById('seZweck').value.trim(), autoStandard: document.getElementById('seAuto').checked, mikros: existing ? existing.mikros : {} }, SELECTED_DATE);
}

function removeSupp(id, name) {
  if (confirm(`„${name}“ wirklich entfernen?`)) google.script.run.withSuccessHandler(d => applyFreshState(d, 'Entfernt.')).deleteSupplementMaster(id, SELECTED_DATE);
}

function logClassic(id, fromQuickModal) {
  const k = STATE.klassiker.find(x => String(x.ID) === String(id));
  if (!k) return;
  const mult = PORTION_MULT || 1;
  const scale1 = v => Math.round(Number(v || 0) * mult * 10) / 10;
  const timeEl = document.getElementById(fromQuickModal ? 'qmMealTime' : 'shortcutMealTime');
  const mealTime = (timeEl && timeEl.value) ? timeEl.value : currentHHMM();
  const entryId = 'M_' + Date.now() + '_' + Math.floor(Math.random() * 999);
  const kcal = Math.round(Number(k.Kalorien_kcal || 0) * mult);
  const p = scale1(k.Protein_g), c = scale1(k.Carbs_g), f = scale1(k.Fett_g);
  const mealName = mult === 1 ? k.Name : `${k.Name} (${String(mult).replace('.', ',')}×)`;

  const scaledMicros = {};
  if (k.mikros && typeof k.mikros === 'object') {
    Object.keys(k.mikros).forEach(mk => { scaledMicros[mk] = scale1(k.mikros[mk]); });
  }

  STATE.foodToday.unshift({
    Entry_ID: entryId, Datum: SELECTED_DATE, uhrzeit: mealTime, Mahlzeit: mealName, Quelle: 'Klassiker',
    Kalorien_kcal: kcal, Protein_g: p, Carbs_g: c, Fett_g: f, Ballaststoffe_g: scale1(k.Ballaststoffe_g),
    Notiz: k.Zutaten_Beschreibung || '', mikros: scaledMicros
  });
  recomputeLocalNutrition(kcal, p, c, f);
  if (mult !== 1) setPortionMultiplier(1);
  renderNutritionKpi();
  if (!TAB_DIRTY.food) renderNutritionDashboard();
  else TAB_DIRTY.food = true;
  closeQuickModal();
  showToast(`${mealName} eingetragen ✓`, 1800);
  google.script.run.withFailureHandler(e => showToast('Speicherfehler: ' + e.message, 6000))
    .logClassicMealFast(id, SELECTED_DATE, entryId, mealTime, mult);
}

function delMeal(idx) {
  const item = STATE.foodToday[idx];
  if (!item) return;
  STATE.foodToday.splice(idx, 1);
  recomputeLocalNutrition(-Number(item.Kalorien_kcal || 0), -Number(item.Protein_g || 0), -Number(item.Carbs_g || 0), -Number(item.Fett_g || 0));
  renderNutritionKpi(); renderNutritionDashboard(); showToast('Mahlzeit entfernt.', 1500);
  google.script.run.withFailureHandler(e => showToast('Löschfehler: ' + e.message, 6000))
    .deleteMealEntryFast(item.Entry_ID || '', item.Mahlzeit, item.Kalorien_kcal, SELECTED_DATE);
}

/* ==================== TRAINING & DISZIPLINEN ==================== */
function toggleExpandList(key) {
  UI_EXPAND[key] = !UI_EXPAND[key];
  if (key === 'plan' || key === 'garmin') renderTrainingTab();
  if (key === 'blood') renderBloodList();
  if (key === 'micros') renderMicrosGrid();
}

function formatWorkoutSummaryLine(w) {
  const sp = translateSport(w.Sportart);
  const isGame = sp === 'Padel' || sp === 'Tennis';
  const isStrength = sp === 'Krafttraining' || sp === 'Yoga / Dehnen';
  const isSwim = sp === 'Schwimmen';
  const isRun = sp === 'Laufen' || sp === 'Laufband' || sp === 'Trailrunning';
  const isBike = sp === 'Radfahren' || sp === 'Indoor-Rad';
  const parts = [];

  if (isSwim) {
    const meters = Math.round(Number(w.Distanz_km || 0) * 1000);
    const durMin = Number(w.Dauer_Min || 0);
    if (meters > 0) parts.push(`${meters} m`);
    if (durMin > 0) parts.push(`${fmtDE(durMin, 1)} Min`);
    if (meters >= 100 && durMin > 0 && typeof fmtSwimPaceTick === 'function') parts.push(`${fmtSwimPaceTick(durMin / (meters / 100))} /100m`);
    if (Number(w.Avg_HF) > 0) parts.push(`Ø ${Math.round(Number(w.Avg_HF))} bpm`);
    return parts.join(' · ');
  }

  if (!isGame && !isStrength && Number(w.Distanz_km) > 0) parts.push(`${fmtDE(w.Distanz_km, 2)} km`);
  if (Number(w.Dauer_Min) > 0) parts.push(`${fmtDE(w.Dauer_Min, 1)} Min`);
  if (!isGame && !isStrength && w.Avg_Pace_Speed && w.Avg_Pace_Speed !== '--') parts.push(String(w.Avg_Pace_Speed).replace('.', ','));
  if (Number(w.Avg_HF) > 0) parts.push(`Ø ${Math.round(Number(w.Avg_HF))} bpm`);

  if (isRun) {
    if (Number(w.details?.cadence_spm) > 0) parts.push(`${Math.round(Number(w.details.cadence_spm))} spm`);
    if (Number(w.details?.avg_power_w) > 0) parts.push(`${Math.round(Number(w.details.avg_power_w))} W`);
  } else if (isBike) {
    if (Number(w.details?.avg_power_w) > 0) parts.push(`${Math.round(Number(w.details.avg_power_w))} W`);
    if (Number(w.details?.cadence_spm) > 0) parts.push(`${Math.round(Number(w.details.cadence_spm))} rpm`);
  } else if (sp === 'Skifahren' && Number(w.Hoehenmeter_m) > 0) {
    parts.push(`${Math.round(Number(w.Hoehenmeter_m))} HM`);
  }
  return parts.join(' · ');
}

function renderTrainingTab() {
  const a = STATE.analytics, p = a.polarization, th = getChartTheme();
  renderAmpelCards('overallSportGrid', a.overallSportCards);
  renderUnifiedCoachBox('sportOverallCoachBox', 'Training', a.coaches.sportGesamt, 'Tippe oben auf „KI-Coach“, um eine Gesamt-Trainings-Einordnung abzurufen.', 'SPORT_Gesamt');

  if (a.postIllness && a.postIllness.active) {
    const piEl = document.getElementById('sportOverallCoachBox');
    if (piEl) {
      const piTxt = a.postIllness.phase === 'genesend'
        ? `Genesungs-Phase (${escHtml(a.postIllness.symptome)}): Wiedereinstieg über ruhigen Z2-Puls steuern.`
        : `Wiedereinstieg (Tag ${a.postIllness.daysSinceEnd + 1}/10): Locker über Puls & Bein-ACWR steuern.`;
      piEl.innerHTML += `<div class="coach-stale-hint"><span class="ico-inline">${uiIcon('bandage', 'ui-ico-xs')} ${piTxt}</span></div>`;
    }
  }

  document.getElementById('polarBox').innerHTML = `
    <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:7px;flex-wrap:wrap;gap:6px;">
      <span><span class="p-dot-lgd p-zero" style="margin-left:0;"></span> Z1–Z2 (≤ ${p.ref_z2_max}): <strong>${p.z1_z2_pct} %</strong></span>
      <span><span class="p-dot-lgd p-mild" style="margin-left:0;"></span> Z3: <strong>${p.z3_gray_pct} %</strong></span>
      <span><span class="p-dot-lgd p-high" style="margin-left:0;"></span> Z4–Z5: <strong>${p.z4_z5_pct} %</strong></span>
    </div>
    <div class="bar-bg" style="display:flex;height:11px;">
      <div style="width:${p.z1_z2_pct}%;background:#22c55e;"></div>
      <div style="width:${p.z3_gray_pct}%;background:#f59e0b;"></div>
      <div style="width:${p.z4_z5_pct}%;background:#ef4444;"></div>
    </div>`;

  document.getElementById('vo2CardsBox').innerHTML = `
    <div class="micro-card"><div style="font-size:11px;color:var(--muted);">VO2max Laufen</div><div style="font-size:22px;font-weight:800;">${a.vo2maxRun || '--'}</div><div style="font-size:10px;color:var(--muted);">Garmin / Spiro</div></div>
    <div class="micro-card"><div style="font-size:11px;color:var(--muted);">VO2max Rad</div><div style="font-size:22px;font-weight:800;">${a.vo2maxBike || '--'}</div><div style="font-size:10px;color:var(--muted);">Watt / Peloton</div></div>`;

  const zones = Object.values(a.latestZones);
  document.getElementById('zonesBox').innerHTML = zones.length ? `
    <table class="mini-table">
      <tr><th>Sportart</th><th>VO2max</th><th>VT1 / VT2</th><th>Z1</th><th>Z2</th><th>Z3</th><th>Z4</th><th>Z5</th></tr>
      ${zones.map(z => `<tr><td><strong>${z.Sportart}</strong></td><td>${z.VO2max || '--'}</td><td>${z.VT1_Schwelle || '--'} / ${z.VT2_Schwelle || '--'}</td><td>${z.Z1_Reg || '--'}</td><td style="color:var(--green);font-weight:700;">${z.Z2_GA1 || '--'}</td><td>${z.Z3_GA2 || '--'}</td><td>${z.Z4_Schwelle || '--'}</td><td>${z.Z5_VO2max || '--'}</td></tr>`).join('')}
    </table>` : '<div style="font-size:12.5px;color:var(--muted);">Noch keine Spiro-Zonen geladen.</div>';

  document.getElementById('gearList').innerHTML = a.gearStatus.map(g => {
    const noteClean = String(g.Notiz || '').trim();
    return `<div class="list-item" style="display:block;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div style="min-width:0;flex:1;">
          <span class="badge b-beige">${g.Typ}</span> <strong>${escHtml(g.Modell)}</strong>
          ${String(g.Aktiv_Standard).toUpperCase() === 'JA' ? '<span class="badge b-green" style="margin-left:4px;">Aktiv</span>' : `<button class="btn btn-ghost btn-sm" style="margin-left:4px;" onclick="activateGear('${g.Gear_ID}')">Aktiv</button>`}
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="font-size:12px;font-weight:700;color:${g.warn ? 'var(--red)' : 'var(--text)'};">${fmtDE(g.totalKm, 1)} / ${g.Max_km_Limit} km</span>
          <button class="btn btn-danger btn-sm" onclick="removeGear('${g.Gear_ID}','${escJsArg(g.Modell)}')">✕</button>
        </div>
      </div>
      <div class="bar-bg"><div class="bar-fill" style="width:${g.pct}%;background:${g.warn ? th.red : th.ink};"></div></div>
      ${noteClean ? `<div style="font-size:11px;color:var(--muted);margin-top:3px;">${escHtml(noteClean)}</div>` : ''}
    </div>`;
  }).join('');

  renderUpcomingPlanList();

  const allGarmin = STATE.garmin || [];
  const shownGarmin = UI_EXPAND.garmin ? allGarmin : allGarmin.slice(0, 3);
  const garminToggle = allGarmin.length > 3
    ? `<button class="expand-toggle-btn" onclick="toggleExpandList('garmin')">${UI_EXPAND.garmin ? '▲ Auf letzte 3 reduzieren' : `+ Alle ${allGarmin.length} Trainings anzeigen`}</button>`
    : '';
  document.getElementById('garminList').innerHTML = shownGarmin.length ? shownGarmin.map(w => `
    <div class="list-item">
      <div style="min-width:0;flex:1;">
        <div style="font-size:11px;color:var(--muted);">${fmtDateDM(w.Datum)} · ${translateSport(w.Sportart)}</div>
        <div style="font-weight:600;font-size:13px;">${escHtml(w.Titel)}</div>
        <div style="font-size:11.5px;color:var(--muted);">${formatWorkoutSummaryLine(w)}</div>
      </div>
      <div style="display:flex;gap:4px;flex-shrink:0;">
        <button class="btn btn-ghost btn-sm" onclick="triggerReanalyze('${w.Activity_ID}')">KI</button>
        ${String(w.Activity_ID).startsWith('PEL_') ? '' : (w.FIT_Drive_URL ? `<a href="${w.FIT_Drive_URL}" target="_blank" class="badge b-green" style="text-decoration:none;padding:5px 7px;">.FIT</a>` : `<button class="btn btn-ghost btn-sm" onclick="downloadFit('${w.Activity_ID}')">.FIT</button>`)}
      </div>
    </div>`).join('') + garminToggle : '<div style="font-size:12.5px;color:var(--muted);">Noch keine Trainings.</div>';

  if (CURRENT_SPORT_SUBTAB !== 'Gesamt') renderSportDetailView(CURRENT_SPORT_SUBTAB);
}

function selectSportSubTab(sportKey) {
  CURRENT_SPORT_SUBTAB = sportKey;
  document.querySelectorAll('#sportSubNav .pill').forEach(b => b.classList.toggle('selected', b.dataset.sport === sportKey));
  document.getElementById('sportViewGesamt').style.display = sportKey === 'Gesamt' ? 'block' : 'none';
  document.getElementById('sportViewDetail').style.display = sportKey === 'Gesamt' ? 'none' : 'block';
  if (sportKey === 'Gesamt') {
    if (typeof Chart !== 'undefined') renderTrainCharts();
  } else {
    renderSportDetailView(sportKey);
    triggerActiveTabCoaches('train');
  }
}

function renderSportDetailView(sportKey) {
  if (!STATE || !STATE.analytics.sportStats) return;
  const stat = STATE.analytics.sportStats[sportKey];
  if (!stat) return;
  const th = getChartTheme();

  const unitWord = stat.count === 1 ? 'Einheit' : 'Einheiten';
  document.getElementById('sdTitle').textContent = `${sportKey} (28 Tage)`;
  let meta = '';
  if (sportKey === 'Schwimmen') meta = `${stat.count} ${unitWord} · ${stat.totalMeters} m · ${stat.totalMin} Min`;
  else if (sportKey === 'Krafttraining') meta = `${stat.count} ${unitWord} · ${stat.totalMin} Min (Ø ${stat.avgDur} Min)`;
  else if (sportKey === 'Radfahren') meta = `${stat.count} ${unitWord} · ${fmtDE(stat.totalKm, 1)} km · ${stat.totalMin} Min`;
  else meta = `${stat.count} ${unitWord} · ${fmtDE(stat.totalKm, 1)} km · Ø ${stat.avgPaceStr || '--'} /km (185 cm)`;
  document.getElementById('sdSummaryMeta').textContent = meta;

  document.getElementById('sdMetricsGrid').innerHTML = (stat.metrics || []).map(m => {
    const dotCol = m.status === 'green' ? th.green : (m.status === 'amber' ? th.amber : (m.status === 'red' ? th.red : th.muted));
    const valText = m.displayValue ? m.displayValue : (m.value > 0 ? `${fmtDE(m.value, 1)} ${m.unit}` : '--');
    const infoKey = m.info || resolveSportMetricInfoKey(sportKey, m.label);
    const sparkHtml = (m.spark && m.spark.length >= 2)
      ? renderMiniSparklineSvg(m.spark, { status: m.status, target: m.sparkTarget, label: '28T', invert: !!m.sparkInvert })
      : '';
    return `<div class="ref-card tone-${m.status}">
      <div>
        <div class="card-title" style="margin-bottom:3px;"><span class="title-left">${m.label}${infoKey ? ` <span class="info-icon" data-info="${infoKey}">i</span>` : ''}</span></div>
        <div class="ref-val" style="margin-top:2px;">${valText}</div>
        <div class="ref-track"><div class="ref-sweet"></div>${m.value > 0 ? `<div class="ref-dot" style="left:${m.pct}%;background:${dotCol};"></div>` : ''}</div>
        <div style="font-size:10px;color:var(--muted);">${m.refText}</div>
      </div>
      ${sparkHtml}
    </div>`;
  }).join('');

  renderUnifiedCoachBox('sdCoachTipsBox', sportKey, stat.tips, `Tippe oben auf „KI-Coach“, um ${sportKey}-Tipps zu laden.`, 'SPORT_' + sportKey);
  if (typeof Chart !== 'undefined') renderSportDetailCharts(sportKey, stat);
  bindInfoIcons();
}

/* ==================== KÖRPER, EKG & BLUTWERTE ==================== */
function renderBloodRowHtml(b) {
  const st = String(b.Status || 'Normal');
  const stLow = st.toLowerCase();
  let cls = 'b-green', badgeLabel = st;
  if (b.optimalGenetic) { cls = 'b-beige'; badgeLabel = st === 'Normal' ? 'Bekannt' : `Bekannt · ${st}`; }
  else if (stLow.includes('norm')) { cls = b.optimalStatus === 'suboptimal' ? 'b-amber' : 'b-green'; badgeLabel = b.optimalStatus === 'suboptimal' ? 'Suboptimal' : 'Normal'; }
  else { cls = (stLow.includes('erh') || stLow.includes('hoch')) ? 'b-red' : 'b-amber'; badgeLabel = st; }

  let deltaHtml = '';
  if (b.delta !== null && b.delta !== undefined) {
    const arrow = b.trend === 'up' ? '▲' : (b.trend === 'down' ? '▼' : '•');
    deltaHtml = `<span class="badge b-beige" style="margin-left:4px;">${arrow} ${b.delta > 0 ? '+' : ''}${fmtDE(b.delta, 2)}</span>`;
  }
  let optHtml = '';
  if (b.optimalLabel) {
    optHtml = b.optimalGenetic
      ? `<div class="blood-opt-tag blood-opt-gen">${uiIcon('dna', 'ui-ico-xs')} ${escHtml(b.optimalLabel)}</div>`
      : `<div class="blood-opt-tag ${b.optimalStatus === 'optimal' ? 'blood-opt-ok' : 'blood-opt-sub'}">${uiIcon('target', 'ui-ico-xs')} ${escHtml(b.optimalLabel)}</div>`;
  }
  const sparkHtml = (b.series && b.series.length >= 2) ? renderBloodSparklineSvg(b.series, b.Einheit, b.optimalGenetic ? 'normal' : b.Status) : '';

  return `<div class="blood-row">
    <div class="blood-meta">
      <strong style="font-size:13px;">${escHtml(b.Biomarker)}</strong>${deltaHtml}
      <div style="font-size:11px;color:var(--muted);">${fmtDateMY(b.Datum)} · Ref: ${escHtml(b.refShort || b.Referenzbereich || '--')}</div>
      ${optHtml}
    </div>
    ${sparkHtml}
    <div class="blood-val"><strong>${escHtml(b.Wert)} ${escHtml(b.Einheit)}</strong><br><span class="badge ${cls}">${escHtml(badgeLabel)}</span></div>
  </div>`;
}

function renderBloodList() {
  const listEl = document.getElementById('bloodList');
  if (!listEl || !STATE) return;
  const allMarkers = (STATE.analytics.bloodHistory || { latestList: [] }).latestList || [];
  const q = (document.getElementById('bloodSearchInput')?.value || '').trim().toLowerCase();

  if (!allMarkers.length) {
    listEl.innerHTML = '<div style="font-size:12.5px;color:var(--muted);">Noch keine Blutwerte importiert.</div>';
    return;
  }
  if (q) {
    const hits = allMarkers.filter(b => String(b.Biomarker || '').toLowerCase().includes(q) || String(b.Status || '').toLowerCase().includes(q));
    listEl.innerHTML = hits.length ? hits.map(renderBloodRowHtml).join('') : `<div style="font-size:12.5px;color:var(--muted);">Keine Treffer für „${escHtml(q)}“.</div>`;
    return;
  }

  const actionable = allMarkers.filter(b => b.isOutOfRange && !b.optimalGenetic);
  const genetic = allMarkers.filter(b => b.isOutOfRange && b.optimalGenetic);
  const ok = allMarkers.filter(b => !b.isOutOfRange);

  let html = actionable.length ? actionable.map(renderBloodRowHtml).join('') : `<div class="ico-inline" style="font-size:12.5px;color:var(--green);font-weight:600;">${uiIcon('check', 'ui-ico-xs')} Alle steuerbaren Werte optimal!</div>`;
  if (genetic.length) {
    html += `<div class="section-eyebrow" style="margin-top:11px;padding-top:9px;border-top:1px dashed var(--border);">Genetische Marker (${genetic.length} · bekannt)</div>` + genetic.map(renderBloodRowHtml).join('');
  }
  if (ok.length) {
    if (UI_EXPAND.blood) html += `<div class="section-eyebrow" style="margin-top:11px;padding-top:9px;border-top:1px solid var(--divider);">Grüner Bereich (${ok.length})</div>` + ok.map(renderBloodRowHtml).join('');
    html += `<button class="expand-toggle-btn" onclick="toggleExpandList('blood')">${UI_EXPAND.blood ? '▲ Grüne Werte ausblenden' : `+ Alle ${ok.length} Werte im grünen Bereich anzeigen`}</button>`;
  }
  listEl.innerHTML = html;
}

function renderBloodCoachBox() {
  const box = document.getElementById('bloodCoachBox');
  const bh = STATE.analytics.bloodHistory || { latestList: [] };
  const bc = STATE.analytics.coaches.blood;
  if (!bh.latestList.length) {
    box.innerHTML = 'Lade ganz unten deine Aware-Labor-PDF hoch.';
    return;
  }
  if (!bc) { box.innerHTML = '<strong>KI-Coach prüft deine Aware-Blutwerte...</strong>'; return; }

  const isExpanded = !!window.PDF_EXPORT_MODE || !!COACH_EXPANDED.BLOOD;
  const items = bc.auffaelligkeiten || [];
  const moreBtn = !window.PDF_EXPORT_MODE
    ? `<button type="button" class="coach-more-btn" onclick="toggleCoachExpand('BLOOD')">${isExpanded ? '▲' : `Plan (${items.length}) ▾`}</button>`
    : '';

  const itemsHtml = items.map(item => `
    <div class="ref-card tone-${item.ampel === 'red' ? 'red' : 'amber'}" style="padding:10px 12px;">
      <strong style="font-size:12px;color:var(--text);">${item.marker}</strong>
      <div style="font-size:11.5px;color:var(--text-soft);margin-top:3px;">${item.einordnung}</div>
      <div style="font-size:11.5px;color:var(--text);margin-top:4px;"><strong>Plan:</strong> ${item.tipp}</div>
    </div>`).join('');

  const bodyHtml = isExpanded
    ? `<div class="coach-expanded-body" style="max-height:360px;">
        ${itemsHtml ? `<div class="grid-2" style="gap:8px;margin:6px 0;">${itemsHtml}</div>` : ''}
        ${bc.gesamt_tipps && bc.gesamt_tipps.length ? `<ul style="padding-left:17px;margin-top:5px;">${bc.gesamt_tipps.map(t => `<li>${formatCoachLine(t)}</li>`).join('')}</ul>` : ''}
        ${bc.muster ? `<div class="coach-pattern"><strong>Verlauf:</strong> ${bc.muster}</div>` : ''}
        ${bc.hinweis ? `<div style="font-size:11px;color:var(--muted);margin-top:5px;">${bc.hinweis}</div>` : ''}
      </div>`
    : '';

  box.innerHTML = `
    <div class="coach-teaser-row">
      <div class="coach-teaser-text ${!isExpanded ? 'clamped' : ''}">
        <strong>Blutwerte (${fmtDateMY(bc.stand_datum)}):</strong> ${bc.kurzfazit}
      </div>
      ${moreBtn}
    </div>
    ${bodyHtml}`;
}

function renderBodyTab() {
  const bd = STATE.analytics.bodyData;
  const dd = bd.deviceDates || {};
  document.getElementById('dateTagOura').textContent = dd.oura ? `Stand: ${fmtDateDM(dd.oura)}` : '--';
  document.getElementById('dateTagBodyScan').textContent = dd.bodyScan ? `Stand: ${fmtDateDM(dd.bodyScan)}` : '--';
  document.getElementById('dateTagBpm').textContent = dd.bpm ? `Stand: ${fmtDateDM(dd.bpm)}` : '--';

  renderAmpelCards('ouraSummaryGrid', bd.ouraCards);
  renderAmpelCards('bodyScanSummaryGrid', bd.bodyScanCards);

  const ecgEl = document.getElementById('ecgStatusBar');
  if (ecgEl && bd.ecgCard) {
    const ec = bd.ecgCard;
    const bCls = ec.status === 'green' ? 'b-green' : (ec.status === 'amber' ? 'b-amber' : 'b-beige');
    ecgEl.innerHTML = `<div class="ecg-status-bar tone-${ec.status || 'neutral'}">
      <span class="title-left"><strong class="ico-inline">${uiIcon('ecg', 'ui-ico-xs ico-green')} ${ec.title}</strong><span style="font-size:11px;color:var(--muted);">${escHtml(ec.sub)}</span></span>
      <span class="badge ${bCls}">${escHtml(ec.value)}</span>
    </div>`;
  }

  renderAmpelCards('bpmSummaryGrid', bd.bpmCards);
  renderUnifiedCoachBox('bodyCoachBox', 'Körper', STATE.analytics.coaches.body, 'Tippe oben auf „KI-Coach“, um deine Körperwerte auswerten zu lassen.', 'BODY');
  renderBloodCoachBox();
  renderBloodList();

  document.getElementById('vaultList').innerHTML = STATE.vault.length ? STATE.vault.map(v => {
    const fId = String(v.Drive_File_ID || v.File_ID || '').replace(/'/g, '');
    const fName = escJsArg(v.Dateiname || 'Dokument');
    return `<div class="list-item">
      <div style="min-width:0;flex:1;">
        <span class="badge b-beige">${v.Kategorie}</span> <strong class="vault-fname" style="font-size:12px;">${escHtml(v.Dateiname)}</strong>
        <div style="font-size:11px;color:var(--muted);">${fmtDateDM(v.Datum)} · ${escHtml(v.Extraktion_Status)}</div>
      </div>
      <div style="display:flex;gap:4px;flex-shrink:0;">
        <a href="${v.Drive_URL}" target="_blank" class="btn btn-ghost btn-sm" style="text-decoration:none;">Drive</a>
        <button class="btn btn-danger btn-sm" onclick="removeVaultDoc('${fId}','${fName}')">✕</button>
      </div>
    </div>`;
  }).join('') : '<div style="font-size:12.5px;color:var(--muted);">Noch keine Dokumente archiviert.</div>';
}

function removeVaultDoc(fileId, fileName) {
  if (!confirm(`„${fileName}“ wirklich löschen?`)) return;
  showToast(`Lösche ${fileName}...`, 3000);
  google.script.run.withSuccessHandler(r => applyFreshState(r.dashboard, r.result?.message || 'Gelöscht.'))
    .withFailureHandler(e => showToast('Löschfehler: ' + e.message, 6000)).deleteVaultDoc(fileId, fileName, SELECTED_DATE);
}

/* ==================== WETTKÄMPFE, ZIELE & COACH-TAB ==================== */
function renderRacesTab() {
  renderUnifiedCoachBox('raceCoachBox', 'Wettkämpfe', STATE.analytics.coaches.races, 'Tippe oben auf „KI-Coach“, um deine Wettkampf-Readiness abzurufen.', 'RACES');
  const races = STATE.analytics.races || [];
  const sel = document.getElementById('raceGpxSelect');
  sel.innerHTML = races.length
    ? races.map(r => `<option value="${r.ID}">${escHtml(r.Titel)} (${fmtDateDM(r.Zieldatum)})</option>`).join('')
    : '<option value="">Unten zuerst einen Wettkampf anlegen</option>';

  const cont = document.getElementById('racesContainer');
  if (!races.length) {
    cont.innerHTML = '<div class="card">Noch keine Wettkämpfe angelegt.</div>';
    return;
  }

  cont.innerHTML = races.map((r, idx) => {
    const g = r.mainGpx;
    return `<div class="card">
      <div class="card-title">
        <span class="title-left"><span class="badge b-dark">${escHtml(r.Prioritaet || 'Wettkampf')}</span> <strong style="font-size:15px;color:var(--text);">${escHtml(r.Titel)}</strong></span>
        <div>${r.daysLeft !== null ? `<span class="badge b-green">${r.daysLeft} Tage</span>` : ''}<span class="badge b-beige" style="margin-left:4px;">${fmtDateDM(r.Zieldatum)}</span></div>
      </div>
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:9px;line-height:1.45;">
        <strong>Ziel:</strong> ${escHtml(r.Zielwert)}<br>${escHtml(r.readinessNote)}
      </div>
      ${g ? `
        <div class="grid-4" style="margin-bottom:9px;">
          <div class="micro-card"><div style="font-size:10.5px;color:var(--muted);">Distanz</div><strong style="font-size:16px;">${fmtDE(g.Distanz_km, 2)} km</strong></div>
          <div class="micro-card"><div style="font-size:10.5px;color:var(--muted);">Höhenmeter</div><strong style="font-size:16px;">+${Math.round(Number(g.HM_Auf_m || 0))} m</strong></div>
          <div class="micro-card"><div style="font-size:10.5px;color:var(--muted);">Intensität</div><strong style="font-size:16px;">${fmtDE(g.HM_Pro_km, 1)} HM/km</strong></div>
          <div class="micro-card"><div style="font-size:10.5px;color:var(--muted);">Max. Steig.</div><strong style="font-size:16px;">${fmtDE(g.Max_Steigung_Pct, 1)} %</strong></div>
        </div>
        <div class="chart-wrap-lg"><canvas id="chartRaceGpx_${idx}"></canvas></div>
        <div style="font-size:11px;color:var(--muted);margin-top:5px;">${escHtml(g.Name)} · <a href="${g.Drive_URL}" target="_blank" style="color:var(--anthracite);font-weight:600;">.GPX in Drive ↗</a></div>
      ` : `<div style="padding:12px;background:var(--surface-soft);border-radius:11px;font-size:12px;color:var(--muted);">Noch keine GPX-Strecke verknüpft.</div>`}
    </div>`;
  }).join('');
}

function renderDecentralizedGoals() {
  const goals = STATE.analytics.goals || [];
  const renderList = (list, prefix, formId, emptyTxt) => list.length ? list.map(g => {
    const hasDays = g.daysLeft !== null && g.daysLeft !== undefined && !isNaN(g.daysLeft);
    return `<div class="list-item">
      <div style="min-width:0;flex:1;"><strong>${escHtml(g.Titel)}</strong><div style="font-size:11.5px;color:var(--muted);">Ziel: ${escHtml(String(g.Zielwert || '').replace(/(\d)\.(\d)/g, '$1,$2'))}</div></div>
      <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
        ${hasDays ? `<span class="badge b-dark">${g.daysLeft} T</span>` : '<span class="badge b-green">Aktiv</span>'}
        <button class="btn btn-ghost btn-sm" onclick="editCategoryGoal('${g.ID}','${prefix}','${formId}')">${uiIcon('edit', 'ui-ico-xs')}</button>
        <button class="btn btn-danger btn-sm" onclick="removeGoal('${g.ID}')">✕</button>
      </div>
    </div>`;
  }).join('') : `<div style="font-size:12px;color:var(--muted);">${emptyTxt}</div>`;

  const tEl = document.getElementById('trainGoalsList');
  const bEl = document.getElementById('bodyGoalsList');
  const rEl = document.getElementById('raceGoalsList');
  if (tEl) tEl.innerHTML = renderList(goals.filter(g => /pace|leistung|train/i.test(String(g.Typ))), 'tg', 'trainGoalForm', 'Keine Trainingsziele.');
  if (bEl) bEl.innerHTML = renderList(goals.filter(g => /gewicht|körper/i.test(String(g.Typ))), 'bg', 'bodyGoalForm', 'Keine Körperziele.');
  if (rEl) rEl.innerHTML = renderList(goals.filter(g => /wettkampf/i.test(String(g.Typ))), 'rg', 'raceGoalForm', 'Keine Wettkämpfe.');
}

function editCategoryGoal(goalId, prefix, formId) {
  const g = (STATE.analytics.goals || []).find(x => String(x.ID) === String(goalId));
  if (!g) return;
  document.getElementById(formId).style.display = 'block';
  document.getElementById(prefix + 'EditId').value = g.ID;
  document.getElementById(prefix + 'Title').value = g.Titel;
  document.getElementById(prefix + 'Val').value = g.Zielwert;
  document.getElementById(prefix + 'Date').value = g.Zieldatum || '';
  document.getElementById(prefix + 'Note').value = g.Notiz || '';
}

function saveCategoryGoal(typ, prefix) {
  const id = document.getElementById(prefix + 'EditId').value;
  const obj = { id, typ, titel: document.getElementById(prefix + 'Title').value.trim(), zielwert: document.getElementById(prefix + 'Val').value.trim(), zieldatum: document.getElementById(prefix + 'Date').value.trim(), notiz: document.getElementById(prefix + 'Note').value.trim() };
  if (!obj.titel) return showToast('Bitte Titel angeben.');
  const formMap = { tg: 'trainGoalForm', bg: 'bodyGoalForm', rg: 'raceGoalForm' };
  document.getElementById(formMap[prefix]).style.display = 'none';
  google.script.run.withSuccessHandler(d => {
    ['EditId','Title','Val','Date','Note'].forEach(k => document.getElementById(prefix + k).value = '');
    applyFreshState(d, id ? 'Aktualisiert ✓' : 'Angelegt ✓');
  })[id ? 'updateGoalEntry' : 'saveGoalEntry'](obj, SELECTED_DATE);
}

function removeGoal(id) {
  if (confirm('Dieses Ziel wirklich löschen?')) google.script.run.withSuccessHandler(d => applyFreshState(d, 'Gelöscht.')).deleteGoalEntry(id, SELECTED_DATE);
}

function renderAiUsageBar() {
  const u = STATE?.aiUsage;
  if (!u) return;
  const eurStr = fmtEur(u.spendEur);
  const hdrBtn = document.getElementById('headerCostBtn');
  if (hdrBtn) {
    hdrBtn.textContent = eurStr;
    hdrBtn.title = `KI-Kosten ${u.ym}: ${eurStr} (antippen für 3-Jahres-Übersicht)`;
  }
  const el = document.getElementById('aiUsageBar');
  if (el) {
    el.innerHTML = `
      <span><strong>KI (${u.ym}):</strong> ca. <strong>${eurStr}</strong> · Heute: <strong>${u.callsToday}/${u.maxDaily}</strong></span>
      <button type="button" class="btn btn-ghost btn-sm" onclick="openCostModal()">3-Jahres-Übersicht</button>`;
  }
}

function cleanArchiveTitle(typ, rawTitle, datum) {
  let t = String(rawTitle || '').trim();
  const escTyp = String(typ || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (escTyp) t = t.replace(new RegExp('^' + escTyp + '\\s*[:\\-–]?\\s*', 'i'), '').trim();
  if (/^\([^)]+\)$/.test(t)) t = t.slice(1, -1).trim();
  return t || fmtDateDM(datum);
}

function renderCoachTab() {
  renderAiUsageBar();
  if (STATE.reports.length) {
    const latest = STATE.reports[0];
    document.getElementById('activeReportTitle').textContent = latest.Titel;
    document.getElementById('coachOutput').innerHTML = parseMdSafe(latest.Volltext_Markdown);
    document.getElementById('reportArchive').innerHTML = STATE.reports.map((rep, idx) => {
      const typ = String(rep.Typ || 'Bericht');
      const cleanTitle = cleanArchiveTitle(typ, rep.Titel, rep.Datum);
      const timeMatch = String(rep.Zeitstempel || '').match(/(\d{2}:\d{2})/);
      return `<div class="list-item" style="cursor:pointer;" onclick="openReport(${idx})">
        <div style="min-width:0;flex:1;"><span class="badge b-beige">${escHtml(typ)}</span> <strong style="margin-left:4px;font-size:12.5px;">${escHtml(cleanTitle)}</strong><div style="font-size:11px;color:var(--muted);">${fmtDateDM(rep.Datum)}${timeMatch ? ' · ' + timeMatch[1] : ''}</div></div>
        <span style="font-size:12px;font-weight:600;flex-shrink:0;">→</span>
      </div>`;
    }).join('');
  }
}

/* ==================== PDF-EXPORT (10 ANSICHTEN) ==================== */
function loadExternalScriptOnce(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Skript konnte nicht geladen werden: ' + src));
    document.head.appendChild(s);
  });
}

function ensurePdfLibsLoaded() {
  if (typeof html2canvas !== 'undefined' && window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
  if (!PDF_LIBS_PROMISE) {
    PDF_LIBS_PROMISE = Promise.all([
      loadExternalScriptOnce('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'),
      loadExternalScriptOnce('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js')
    ]).catch(err => { PDF_LIBS_PROMISE = null; throw err; });
  }
  return PDF_LIBS_PROMISE;
}

function sanitizeClonedDocForHtml2Canvas(clonedDoc) {
  clonedDoc.querySelectorAll('.pdf-hide-on-export').forEach(el => { el.style.display = 'none'; });
  clonedDoc.querySelectorAll('.scroll-compact, .scroll-supps, .coach-expanded-body, .wo-analysis-scroll, .md-box-scroll').forEach(el => {
    el.style.maxHeight = 'none';
    el.style.overflow = 'visible';
  });
}

async function exportFullUiPdf() {
  const btn = document.getElementById('uiPdfExportBtn');
  const statusEl = document.getElementById('uiPdfStatus');
  if (btn) { btn.disabled = true; btn.textContent = 'Lade PDF-Engine...'; }
  try { await ensurePdfLibsLoaded(); } catch (e) {
    if (btn) { btn.disabled = false; btn.textContent = 'Komplett-UI als PDF'; }
    return showToast('PDF-Bibliotheken fehlgeschlagen: ' + e.message, 6000);
  }

  const includeBioCharts = !!(document.getElementById('pdfIncludeBioCharts')?.checked);
  const origTab = getActiveTabId();
  const origBioSections = { ...BIO_SECTIONS_OPEN };
  const origSportSub = CURRENT_SPORT_SUBTAB;
  const origExpand = { ...UI_EXPAND };
  const origScrollY = window.scrollY;
  const origChartAnim = (typeof Chart !== 'undefined' && Chart.defaults) ? Chart.defaults.animation : undefined;

  const fab = document.querySelector('.fab-btn');
  const mNav = document.querySelector('nav.mobile-nav');
  const prevFab = fab ? fab.style.display : '';
  const prevMNav = mNav ? mNav.style.display : '';
  if (fab) fab.style.display = 'none';
  if (mNav) mNav.style.display = 'none';

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const dark = isDarkTheme();
  const bgHex = dark ? '#0c0f14' : '#f5f2ec';
  const bgRgb = dark ? [12, 15, 20] : [245, 242, 236];
  const txtRgb = dark ? [232, 237, 245] : [30, 35, 43];
  const lineRgb = dark ? [45, 55, 72] : [224, 218, 208];

  try {
    window.PDF_EXPORT_MODE = true;
    if (typeof Chart !== 'undefined' && Chart.defaults) Chart.defaults.animation = false;
    UI_EXPAND.plan = true; UI_EXPAND.garmin = true; UI_EXPAND.blood = true; UI_EXPAND.micros = true;
    ['verdictExtraBox', 'nutEnergyDetailsBox', 'zonesPanel'].forEach(id => {
      const el = document.getElementById(id); if (el) el.style.display = 'block';
    });
    markAllTabsDirty();

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
    const pageW = 210, pageH = 297, margin = 8, headerH = 11;
    const contentW = pageW - 2 * margin, contentH = pageH - margin - (margin + headerH);

    const views = [
      { tab: 'cockpit', sport: null,            label: '1/10 · Übersicht' },
      { tab: 'food',    sport: null,            label: '2/10 · Ernährung' },
      { tab: 'train',   sport: 'Gesamt',        label: '3/10 · Training · Gesamt' },
      { tab: 'train',   sport: 'Laufen',        label: '4/10 · Training · Laufen' },
      { tab: 'train',   sport: 'Radfahren',     label: '5/10 · Training · Radfahren' },
      { tab: 'train',   sport: 'Schwimmen',     label: '6/10 · Training · Schwimmen' },
      { tab: 'train',   sport: 'Krafttraining', label: '7/10 · Training · Krafttraining' },
      { tab: 'bio',     sport: null,            label: '8/10 · Körper' },
      { tab: 'races',   sport: null,            label: '9/10 · Wettkämpfe' },
      { tab: 'coach',   sport: null,            label: '10/10 · Coach' }
    ];

    let isFirstPage = true;
    const dateTag = SELECTED_DATE || formatLocalYMD(new Date());

    for (let i = 0; i < views.length; i++) {
      const v = views[i];
      if (statusEl) statusEl.textContent = `Fotografiere ${v.label}...`;
      if (v.tab === 'bio') {
        BIO_SECTIONS_OPEN.oura = includeBioCharts; BIO_SECTIONS_OPEN.body = includeBioCharts; BIO_SECTIONS_OPEN.bpm = includeBioCharts;
      }
      switchTab(v.tab);
      if (v.tab === 'train' && v.sport) selectSportSubTab(v.sport);
      window.scrollTo(0, 0);
      await sleep(v.tab === 'bio' && includeBioCharts ? 550 : 300);

      const pane = document.getElementById('tab-' + v.tab);
      if (!pane) continue;
      const canvas = await html2canvas(pane, { scale: 1.4, useCORS: true, backgroundColor: bgHex, logging: false, onclone: sanitizeClonedDocForHtml2Canvas });
      const pxPerMm = canvas.width / contentW;
      const slicePxH = Math.floor(contentH * pxPerMm);
      const totalSlices = Math.max(1, Math.ceil(canvas.height / slicePxH));

      for (let sIdx = 0; sIdx < totalSlices; sIdx++) {
        if (!isFirstPage) pdf.addPage();
        isFirstPage = false;
        const srcY = sIdx * slicePxH;
        const curH = Math.min(slicePxH, canvas.height - srcY);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width; sliceCanvas.height = curH;
        const ctx = sliceCanvas.getContext('2d');
        ctx.fillStyle = bgHex; ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        ctx.drawImage(canvas, 0, srcY, canvas.width, curH, 0, 0, canvas.width, curH);

        pdf.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2]); pdf.rect(0, 0, pageW, pageH, 'F');
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9.5); pdf.setTextColor(txtRgb[0], txtRgb[1], txtRgb[2]);
        const partTxt = totalSlices > 1 ? ` (${sIdx + 1}/${totalSlices})` : '';
        pdf.text(`AthleteOS v11.0  |  ${v.label}${partTxt}  |  Stand ${fmtDateDM(dateTag)}`, margin, margin + 6);
        pdf.setDrawColor(lineRgb[0], lineRgb[1], lineRgb[2]); pdf.line(margin, margin + 8.5, pageW - margin, margin + 8.5);
        pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.88), 'JPEG', margin, margin + headerH, contentW, curH / pxPerMm, undefined, 'FAST');
      }
    }

    const fileName = `AthleteOS_UI_${dateTag}.pdf`;
    pdf.save(fileName);
    if (statusEl) statusEl.textContent = `Fertig: ${fileName} heruntergeladen.`;
    showToast(`Voll-PDF „${fileName}“ erstellt ✓`, 4000);
  } catch (err) {
    showToast('PDF-Fehler: ' + err.message, 6000);
  } finally {
    window.PDF_EXPORT_MODE = false;
    if (typeof Chart !== 'undefined' && Chart.defaults && origChartAnim !== undefined) Chart.defaults.animation = origChartAnim;
    UI_EXPAND.plan = origExpand.plan; UI_EXPAND.garmin = origExpand.garmin; UI_EXPAND.blood = origExpand.blood; UI_EXPAND.micros = origExpand.micros;
    const ve = document.getElementById('verdictExtraBox'); if (ve) ve.style.display = VERDICT_DETAILS_OPEN ? 'block' : 'none';
    const ne = document.getElementById('nutEnergyDetailsBox'); if (ne) ne.style.display = NUT_DETAILS_OPEN ? 'block' : 'none';
    const zp = document.getElementById('zonesPanel'); if (zp) zp.style.display = 'none';
    BIO_SECTIONS_OPEN.oura = origBioSections.oura; BIO_SECTIONS_OPEN.body = origBioSections.body; BIO_SECTIONS_OPEN.bpm = origBioSections.bpm;
    CURRENT_SPORT_SUBTAB = origSportSub;
    markAllTabsDirty(); switchTab(origTab);
    if (origTab === 'train') selectSportSubTab(origSportSub);
    if (fab) fab.style.display = prevFab; if (mNav) mNav.style.display = prevMNav;
    if (btn) { btn.disabled = false; btn.textContent = 'Komplett-UI als PDF'; }
    window.scrollTo(0, origScrollY);
  }
}

/* ==================== MULTI-FOTO ESSENS-SCANNER ==================== */
function compressImage(file, cb) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const max = 1024; let w = img.width, h = img.height;
      if (w > max || h > max) { if (w > h) { h = Math.round(h * max / w); w = max; } else { w = Math.round(w * max / h); h = max; } }
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = c.toDataURL('image/jpeg', 0.76);
      cb({ data: dataUrl.split(',')[1], mimeType: 'image/jpeg', preview: dataUrl });
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function addFoodPhotos(fileList, scope) {
  if (!fileList || !fileList.length) return;
  const files = Array.from(fileList);
  const remaining = 8 - FOOD_PHOTOS[scope].length;
  if (remaining <= 0) return showToast('Maximal 8 Fotos pro Scan.');
  files.slice(0, remaining).forEach(file => {
    compressImage(file, item => { FOOD_PHOTOS[scope].push(item); renderFoodPhotoQueue(scope); });
  });
}

function removeFoodPhoto(scope, idx) { FOOD_PHOTOS[scope].splice(idx, 1); renderFoodPhotoQueue(scope); }
function clearFoodPhotos(scope) { FOOD_PHOTOS[scope] = []; renderFoodPhotoQueue(scope); }

function renderFoodPhotoQueue(scope) {
  const list = FOOD_PHOTOS[scope] || [];
  const countEl = document.getElementById(scope === 'qm' ? 'qmPhotoCount' : 'foodPhotoCount');
  const thumbEl = document.getElementById(scope === 'qm' ? 'qmPhotoThumbs' : 'foodPhotoThumbs');
  if (countEl) countEl.textContent = list.length === 1 ? '1 Foto' : `${list.length} Fotos`;
  if (thumbEl) {
    thumbEl.innerHTML = list.map((img, i) => `
      <div class="photo-thumb"><img src="${img.preview}" alt="Foto ${i + 1}"><button type="button" class="photo-thumb-del" onclick="removeFoodPhoto('${scope}', ${i})">✕</button></div>`).join('');
  }
}

function submitFoodScan(noteId, scope, timeInputId) {
  const note = document.getElementById(noteId).value.trim();
  const photos = (FOOD_PHOTOS[scope] || []).map(p => ({ data: p.data, mimeType: p.mimeType }));
  const timeEl = timeInputId ? document.getElementById(timeInputId) : null;
  const chosenTime = (timeEl && timeEl.value) ? timeEl.value : currentHHMM();
  if (!note && !photos.length) return showToast('Bitte Foto oder Text angeben.');

  showToast('KI schätzt Makro- & Mikronährstoffe...', 18000);
  google.script.run.withSuccessHandler(r => {
    LAST_SCANNED_MICROS = r.mikros || null;
    document.getElementById('revTime').value = chosenTime;
    document.getElementById('revName').value = r.mahlzeit || '';
    document.getElementById('revKcal').value = r.kalorien || 0;
    document.getElementById('revProt').value = r.protein_g || 0;
    document.getElementById('revCarb').value = r.carbs_g || 0;
    document.getElementById('revFat').value = r.fett_g || 0;
    document.getElementById('revNote').value = r.notiz || '';
    document.getElementById('revSaveClassic').checked = false;
    clearFoodPhotos(scope);
    document.getElementById('foodReviewBox').style.display = 'block';
    document.getElementById('foodReviewBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('Schätzung bereit ✓', 2200);
  }).withFailureHandler(e => showToast('Fehler: ' + e.message, 6000)).previewFoodScan(note, photos);
}

function confirmReviewedMeal() {
  const entryId = 'M_' + Date.now() + '_' + Math.floor(Math.random() * 999);
  const mealTime = document.getElementById('revTime').value || currentHHMM();
  const meal = {
    mahlzeit: document.getElementById('revName').value, kalorien: Number(document.getElementById('revKcal').value || 0),
    protein_g: Number(document.getElementById('revProt').value || 0), carbs_g: Number(document.getElementById('revCarb').value || 0),
    fett_g: Number(document.getElementById('revFat').value || 0), notiz: document.getElementById('revNote').value,
    quelle: 'Geprüfter Scan', uhrzeit: mealTime, mikros: LAST_SCANNED_MICROS || {}
  };
  const saveCl = document.getElementById('revSaveClassic').checked;

  STATE.foodToday.unshift({
    Entry_ID: entryId, Datum: SELECTED_DATE, uhrzeit: mealTime, Mahlzeit: meal.mahlzeit, Quelle: meal.quelle,
    Kalorien_kcal: meal.kalorien, Protein_g: meal.protein_g, Carbs_g: meal.carbs_g,
    Fett_g: meal.fett_g, Ballaststoffe_g: 0, Notiz: meal.notiz, mikros: meal.mikros
  });
  document.getElementById('foodReviewBox').style.display = 'none';
  document.getElementById('foodNote').value = '';
  document.getElementById('qmFoodNote').value = '';
  recomputeLocalNutrition(meal.kalorien, meal.protein_g, meal.carbs_g, meal.fett_g);
  renderNutritionKpi(); renderNutritionDashboard();
  showToast('Mahlzeit eingetragen ✓', 1800);

  google.script.run
    .withSuccessHandler(res => { if (res && res.newClassic) { STATE.klassiker.push(res.newClassic); renderNutritionDashboard(); storeDayInCaches(STATE, true); } })
    .withFailureHandler(e => showToast('Speicherfehler: ' + e.message, 6000))
    .saveConfirmedMealFast(meal, saveCl, SELECTED_DATE, entryId, mealTime);
}

/* ==================== QUICK-MODAL & AKTIONEN ==================== */
function openQuickModal() {
  document.getElementById('qmMealTime').value = currentHHMM();
  if (STATE) renderKlassikerGrids();
  document.getElementById('quickModal').style.display = 'flex';
}
function closeQuickModal() { document.getElementById('quickModal').style.display = 'none'; }
function submitQuickModalScan() {
  closeQuickModal();
  switchTab('food');
  switchFoodLogTab('scanner');
  submitFoodScan('qmFoodNote', 'qm', 'qmMealTime');
}

function applyFreshState(d, msg) {
  STATE = d;
  SELECTED_DATE = d.selectedDate;
  storeDayInCaches(d, true);
  markOtherDaysStale(d.selectedDate);
  renderAll();
  if (msg) showToast(msg, 2600);
  maybeRunDailyAutoCoaches();
}

function runSync() {
  const btn = document.getElementById('syncBtn');
  if (btn) { btn.disabled = true; btn.innerHTML = `${uiIcon('sync', 'ui-ico-xs')}<span class="sync-txt">...</span>`; }
  setBgSyncIndicator(true, 'Sync...');
  showToast('Synchronisiere Geräte...', 15000);
  google.script.run
    .withSuccessHandler(r => {
      if (btn) { btn.disabled = false; btn.innerHTML = `${uiIcon('sync', 'ui-ico-xs')}<span class="sync-txt">Sync</span>`; }
      setBgSyncIndicator(false);
      PREFETCH_STARTED_FOR = '';
      if (r && r.dashboard) {
        applyFreshState(r.dashboard, 'Alle Daten live aktualisiert ✓');
        prefetchRecentDays(r.dashboard.realToday);
      } else {
        loadDataForDate(SELECTED_DATE, true);
      }
    })
    .withFailureHandler(e => {
      if (btn) { btn.disabled = false; btn.innerHTML = `${uiIcon('sync', 'ui-ico-xs')}<span class="sync-txt">Sync</span>`; }
      setBgSyncIndicator(false);
      showToast('Sync-Fehler: ' + e.message, 6000);
    })
    .triggerManualSync(SELECTED_DATE);
}

function triggerReanalyze(actId) {
  setBgSyncIndicator(true, 'KI-Analyse...');
  showToast('KI analysiert Training im Hintergrund...', 3000);
  google.script.run.withSuccessHandler(d => { setBgSyncIndicator(false); applyFreshState(d, 'Detailanalyse fertig ✓'); })
    .withFailureHandler(e => { setBgSyncIndicator(false); showToast('Fehler: ' + e.message, 6000); }).reanalyzeWorkout(actId, SELECTED_DATE);
}
function triggerRefreshPreWorkout() {
  setBgSyncIndicator(true, 'Pre-Workout...');
  showToast('Erstelle Pre-Workout-Tipps...', 3000);
  google.script.run.withSuccessHandler(d => { setBgSyncIndicator(false); applyFreshState(d, 'Pre-Workout aktualisiert ✓'); })
    .withFailureHandler(e => { setBgSyncIndicator(false); showToast('Fehler: ' + e.message, 6000); }).refreshPreWorkoutForDate(SELECTED_DATE);
}
function changeIllnessStatus(id, st) {
  setBgSyncIndicator(true, 'Status...');
  showToast('Aktualisiere Status...', 2500);
  const reqDate = SELECTED_DATE;
  google.script.run
    .withSuccessHandler(d => {
      ILL_DRAFT = null; MC_DRAFT = null; MC_EDIT_OPEN = false; MC_PANEL_OPEN = false;
      applyFreshState(d, st === 'Erledigt' ? 'Wieder gesund ✓ – Tagesform offen.' : `Status: ${st} ✓`);
      if (st !== 'Erledigt') {
        setBgSyncIndicator(true, 'KI-Plan...');
        google.script.run
          .withSuccessHandler(aiRes => {
            setBgSyncIndicator(false);
            if (aiRes && aiRes.dashboard) applyBgDashboardUpdate(aiRes.dashboard, 'Genesungsplan aktualisiert ✓');
          })
          .withFailureHandler(() => setBgSyncIndicator(false))
          .runPostCheckinAiAsync(reqDate, true, id);
      } else {
        setBgSyncIndicator(false);
      }
    })
    .withFailureHandler(e => { setBgSyncIndicator(false); showToast('Fehler: ' + e.message, 6000); })
    .updateIllnessStatus(id, st, reqDate);
}

function submitGutLog() {
  google.script.run.withSuccessHandler(d => { document.getElementById('gutCarbs').value = ''; document.getElementById('gutNote').value = ''; applyFreshState(d, 'Gespeichert ✓'); })
    .logGutTraining({ carbsPerHour: document.getElementById('gutCarbs').value, stomachRating: document.getElementById('gutRating').value, note: document.getElementById('gutNote').value }, SELECTED_DATE);
}

function submitNewGear() {
  toggleBox('newGearForm');
  google.script.run.withSuccessHandler(d => applyFreshState(d, 'Ausrüstung gespeichert ✓'))
    .saveNewGear({ typ: document.getElementById('gearTyp').value, modell: document.getElementById('gearModel').value, startKm: document.getElementById('gearStartKm').value, maxKm: document.getElementById('gearMaxKm').value, notiz: document.getElementById('gearNote').value }, SELECTED_DATE);
}
function activateGear(id) { google.script.run.withSuccessHandler(d => applyFreshState(d, 'Aktiviert ✓')).setActiveGear(id, SELECTED_DATE); }
function removeGear(id, name) { if (confirm(`„${name}“ wirklich löschen?`)) google.script.run.withSuccessHandler(d => applyFreshState(d, 'Gelöscht.')).deleteGear(id, SELECTED_DATE); }
function downloadFit(actId) { showToast('Lade .FIT nach Drive...', 8000); google.script.run.withSuccessHandler(r => applyFreshState(r.dashboard, '.FIT gespeichert ✓')).exportWorkoutFitToDrive(actId, SELECTED_DATE); }

function bindDropZone(elId, cb) {
  const el = document.getElementById(elId);
  if (!el) return;
  ['dragenter','dragover'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.style.background = 'var(--beige)'; }));
  ['dragleave','drop'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.style.background = 'var(--surface-soft)'; }));
  el.addEventListener('drop', e => { if (e.dataTransfer.files[0]) cb(e.dataTransfer.files[0]); });
}
bindDropZone('dropZone', f => handleVaultFile(f, null));
bindDropZone('icsDropZone', f => handleVaultFile(f, 'RUNNA_ICS'));
bindDropZone('pelotonDropZone', f => handleVaultFile(f, 'PELOTON_CSV'));
bindDropZone('raceDropZone', f => handleRaceGpxUpload(f));

function handleRaceGpxUpload(file) { handleVaultFile(file, 'GPX', document.getElementById('raceGpxSelect').value); }
function handleVaultFile(file, forcedCat, goalId) {
  if (!file) return;
  let cat = forcedCat || document.getElementById('vaultCategory').value;
  if (file.name.toLowerCase().endsWith('.gpx')) cat = 'GPX';
  if (file.name.toLowerCase().endsWith('.ics')) cat = 'RUNNA_ICS';
  if (file.name.toLowerCase().endsWith('.csv')) cat = 'PELOTON_CSV';
  showToast(`Verarbeite ${file.name}...`, 20000);
  const reader = new FileReader();
  reader.onload = e => {
    google.script.run.withSuccessHandler(r => applyFreshState(r.dashboard, r.result.summary))
      .withFailureHandler(err => showToast('Upload-Fehler: ' + err.message, 6000))
      .handleVaultDrop(e.target.result.split(',')[1], file.type || 'application/octet-stream', file.name, cat, SELECTED_DATE, goalId || '');
  };
  reader.readAsDataURL(file);
}

function copyDeepThinkDossier() {
  showToast('Erstelle Dossier...', 6000);
  google.script.run.withSuccessHandler(md => navigator.clipboard.writeText(md).then(() => showToast('Dossier kopiert ✓', 3500))).getDeepThinkPrompt('');
}
function runDriveCsvExport() {
  showToast('Exportiere CSV-Backup...', 10000);
  google.script.run.withSuccessHandler(r => {
    document.getElementById('driveExportResult').innerHTML = `<a href="${r.folderUrl}" target="_blank" style="color:var(--anthracite);font-weight:700;">Drive-Ordner „${r.folderName}“ öffnen ↗</a>`;
    showToast('CSV-Export erstellt ✓');
  }).triggerDriveArchiveExport();
}
function importPlanJson() {
  const raw = document.getElementById('planJsonInput').value.trim();
  if (!raw) return showToast('Bitte JSON-Block einfügen.');
  google.script.run.withSuccessHandler(r => { document.getElementById('planJsonInput').value = ''; applyFreshState(r.dashboard, `${r.result.count} Einheiten geladen ✓`); })
    .withFailureHandler(e => showToast('JSON-Fehler: ' + e.message, 6000)).handlePlanJsonImport(raw, 'Importierter Plan', SELECTED_DATE);
}

function runFullArgonAnalysis() {
  document.getElementById('coachQuestion').value = '';
  setBgSyncIndicator(true, 'Argon...');
  showToast('Gemini 4 Argon erstellt deine Vollanalyse...', 28000);
  google.script.run.withSuccessHandler(r => { setBgSyncIndicator(false); applyFreshState(r.dashboard, 'Vollanalyse fertig ✓'); })
    .withFailureHandler(e => { setBgSyncIndicator(false); showToast('Coach-Fehler: ' + e.message, 6000); }).askCoachOnDemand('', SELECTED_DATE);
}

function quickCoach(q) { document.getElementById('coachQuestion').value = q; askCustomCoach(); }
function askCustomCoach() {
  const q = document.getElementById('coachQuestion').value.trim();
  setBgSyncIndicator(true, 'Argon...');
  showToast('Gemini 4 Argon erstellt deine Detailanalyse...', 28000);
  google.script.run.withSuccessHandler(r => { setBgSyncIndicator(false); applyFreshState(r.dashboard, 'Detailanalyse fertig ✓'); })
    .withFailureHandler(e => { setBgSyncIndicator(false); showToast('Coach-Fehler: ' + e.message, 6000); }).askCoachOnDemand(q, SELECTED_DATE);
}

function openReport(idx) {
  const rep = STATE.reports[idx];
  document.getElementById('activeReportTitle').textContent = rep.Titel;
  document.getElementById('coachOutput').innerHTML = parseMdSafe(rep.Volltext_Markdown);
  document.getElementById('coachOutput').scrollTop = 0;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApp);
} else {
  bootApp();
}

window.addEventListener('load', () => {
  if (!STATE) return;
  const active = getActiveTabId();
  if (typeof Chart !== 'undefined') {
    if (active === 'train') renderTrainCharts();
    if (active === 'bio') renderBioCharts();
    if (active === 'races') renderRaceCharts();
  }
  if (active === 'coach' && typeof marked !== 'undefined') renderCoachTab();
});

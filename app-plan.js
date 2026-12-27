/* AthleteOS v11.0 - Optimistic 0-ms Check-in, 2-Stage Background AI & Compact Workout Drawers */

let MC_EDIT_OPEN = false;
let MC_PANEL_OPEN = false;
let MC_DRAFT = null;
let ILL_DRAFT = null;
const FB_DRAFT = {};
const RTP_OPEN = {};
const WO_DRAWER_OPEN = {};
const WO_DRAWER_TAB = {};
const PRE_DRAWER_OPEN = {};
let PO_DRAFT = null;

const FEEL_LEVELS = ['Sehr schwach', 'Schwach', 'Normal', 'Stark', 'Sehr stark'];
const PAIN_SHORTCUTS = [
  'Knie links', 'Knie rechts',
  'Hüftbeuger links', 'Hüftbeuger rechts',
  'Fuß / Plantar links', 'Fuß / Plantar rechts',
  'Achillessehne / Wade links', 'Achillessehne / Wade rechts',
  'Schienbein links', 'Schienbein rechts',
  'Hüfte', 'Unterer Rücken', 'Schulter / Nacken'
];
const PAIN_CHARACTERS = [
  'Morgensteifigkeit / Anlaufschmerz',
  'Ruheschmerz',
  'Druck-/Belastungsschmerz',
  'Stechend / Ziehend'
];
const ILLNESS_SHORTCUTS = [
  'Erkältung / Schnupfen',
  'Halsschmerzen',
  'Husten / Bronchitis',
  'Kopfschmerzen',
  'Gliederschmerzen',
  'Abgeschlagenheit',
  'Grippe / Fieber',
  'Nebenhöhlen',
  'Magen-Darm',
  'Impfung'
];
const PLAN_OVERRIDE_REASONS = [
  'Arbeit / Termine',
  'Reise / Unterwegs',
  'Müde / Wenig Schlaf',
  'Beine schwer / Zwicken',
  'Wetter / Zeitmangel',
  'Privat / Familie',
  'Bauchgefühl / Pause'
];

const EXTRA_SPORT_SVGS = {
  ski: '<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="16" cy="4.5" r="1.8"/><path d="M14 8.5l-4 2 3.5 3-2 3.5M14 8.5l4 1.5M3 16.5l16 4.5c1.2.3 2-.2 2.4-1"/></svg>',
  padel: '<svg class="ui-ico" viewBox="0 0 24 24"><ellipse cx="14.5" cy="9.5" rx="5" ry="6" transform="rotate(35 14.5 9.5)"/><path d="M10.5 13.5L5 19"/><circle cx="15" cy="8.5" r="0.6"/><circle cx="13" cy="10.5" r="0.6"/></svg>',
  tennis: '<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M5.8 6.2a8.5 8.5 0 0 1 0 11.6"/><path d="M18.2 6.2a8.5 8.5 0 0 0 0 11.6"/></svg>',
  tri: '<svg class="ui-ico" viewBox="0 0 24 24"><polygon points="12 3 21 19 3 19"/><circle cx="12" cy="14" r="1.5"/></svg>',
  yoga: '<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="2"/><path d="M12 9.5v5M6.5 13l5.5-2.5 5.5 2.5M6 18.5c1.8-2 3.8-3 6-3s4.2 1 6 3H6z"/></svg>',
  sport: '<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M12 3v3"/></svg>'
};

function safeParseMd(text) {
  const raw = String(text || '');
  if (typeof marked !== 'undefined' && marked && typeof marked.parse === 'function') {
    return marked.parse(raw);
  }
  return escHtml(raw).replace(/\n/g, '<br>');
}

function escJsArg(str) {
  return String(str ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function truncateTxt(str, maxLen) {
  const s = String(str || '').trim();
  if (!maxLen || s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1).trim() + '…';
}

function applyBgDashboardUpdate(dash, toastMsg) {
  if (!dash) return;
  if (typeof storeDayInCaches === 'function') storeDayInCaches(dash, true);
  if (typeof markOtherDaysStale === 'function') markOtherDaysStale(dash.selectedDate);
  if (dash.selectedDate === SELECTED_DATE) {
    STATE = dash;
    if (typeof renderAll === 'function') renderAll();
  }
  if (toastMsg && typeof showToast === 'function') showToast(toastMsg, 2600);
}

function toggleRtpAdvice(issueId) {
  RTP_OPEN[issueId] = !RTP_OPEN[issueId];
  renderMorningCheckinSection();
}

function toggleMorningPanel(forceVal) {
  MC_PANEL_OPEN = (typeof forceVal === 'boolean') ? forceVal : !MC_PANEL_OPEN;
  if (!MC_PANEL_OPEN) MC_EDIT_OPEN = false;
  renderMorningCheckinSection();
}

function triggerRefreshIllnessAdvice(issueId) {
  if (!issueId) return;
  const reqDate = SELECTED_DATE;
  setBgSyncIndicator(true, 'Genesungsplan...');
  showToast('KI aktualisiert Genesungsplan im Hintergrund...', 3000);
  google.script.run
    .withSuccessHandler(res => {
      setBgSyncIndicator(false);
      MC_PANEL_OPEN = true;
      RTP_OPEN[issueId] = true;
      if (res && res.dashboard) applyBgDashboardUpdate(res.dashboard, 'Genesungsplan aktualisiert ✓');
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler: ' + e.message, 6000);
    })
    .refreshIllnessPlan(issueId, reqDate);
}

/* ==================== FLEXIBLER TRAININGSPLAN ==================== */
function findPlanItemByUid(uid) {
  if (!STATE || !STATE.analytics) return null;
  const pools = [
    ...(STATE.analytics.todayPlans || []),
    ...(STATE.analytics.todaySkippedPlans || []),
    ...(STATE.analytics.upcomingPlan || [])
  ];
  return pools.find(p => String(p.UID) === String(uid)) || null;
}

function renderPlanStatusBadge(p) {
  const reasonShort = p.overrideReason ? truncateTxt(p.overrideReason, 32) : '';
  const reasonTitle = p.overrideReason ? ` title="${escHtml(p.overrideReason)}"` : '';
  if (p.isAutoIllnessSkip) {
    return `<span class="badge b-red"${reasonTitle}>${uiIcon('sick', 'ui-ico-xs')} Auto-geskipt${reasonShort ? ' · ' + escHtml(reasonShort) : ''}</span>`;
  }
  if (p.isSkipped) {
    return `<span class="badge b-red"${reasonTitle}>${uiIcon('skip', 'ui-ico-xs')} Geskipt${reasonShort ? ' · ' + escHtml(reasonShort) : ''}</span>`;
  }
  if (p.overrideAction === 'MOVE') {
    return `<span class="badge b-amber">${uiIcon('calendar', 'ui-ico-xs')} Von ${fmtDateDM(p.Original_Datum)}</span>`;
  }
  if (p.overrideAction === 'SWAP') {
    return `<span class="badge b-amber">${uiIcon('swap', 'ui-ico-xs')} Getauscht (${fmtDateDM(p.Original_Datum)})</span>`;
  }
  return '';
}

function renderRunnaLinkBtn(p) {
  if (!p || !p.Runna_URL) return '';
  return `<a href="${escHtml(p.Runna_URL)}" target="_blank" rel="noopener" class="plan-act-btn" title="In der Runna-App öffnen">Runna ${uiIcon('external', 'ui-ico-xs')}</a>`;
}

function renderTodayPlanBox() {
  const box = document.getElementById('todayPlanBox');
  if (!box || !STATE) return;
  const active = STATE.analytics.todayPlans || [];
  const skipped = STATE.analytics.todaySkippedPlans || [];

  if (!active.length && !skipped.length) {
    box.innerHTML = '<span style="color:var(--muted);font-size:12.5px;">Ruhetag – ideal für Mobility & Erholung.</span>';
    return;
  }

  const activeHtml = active.map(p => {
    const uidArg = escJsArg(p.UID);
    const ovArg = escJsArg(p.overrideId);
    const descLine = truncateTxt([p.Ziel_Zone_Pace, p.Beschreibung].filter(Boolean).join(' · '), 120);
    return `<div class="plan-item-row">
      <div style="min-width:0;flex:1;">
        <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-bottom:3px;">
          <span class="badge ${p.Quelle === 'Fixer Plan' ? 'b-dark' : 'b-beige'}">${escHtml(p.Quelle)}</span>
          ${p.Kategorie ? `<span class="badge b-beige">${escHtml(p.Kategorie)}</span>` : ''}
          ${renderPlanStatusBadge(p)}
        </div>
        <strong class="plan-title-txt" style="font-size:13px;">${escHtml(p.Titel)}</strong>
        ${descLine ? `<div style="font-size:11.5px;color:var(--muted);margin-top:2px;line-height:1.38;">${escHtml(descLine)}</div>` : ''}
      </div>
      <div class="plan-item-actions">
        ${renderRunnaLinkBtn(p)}
        <button type="button" class="plan-act-btn" onclick="openPlanOverrideModal('${uidArg}')">${uiIcon('swap', 'ui-ico-xs')} Anpassen</button>
        ${p.overrideId ? `<button type="button" class="plan-act-btn" onclick="undoPlanOverrideAction('${ovArg}')" title="Zurücksetzen">${uiIcon('undo', 'ui-ico-xs')}</button>` : ''}
      </div>
    </div>`;
  }).join('');

  const skippedHtml = skipped.map(p => {
    const uidArg = escJsArg(p.UID);
    const ovArg = escJsArg(p.overrideId);
    const actionBtn = p.isAutoIllnessSkip
      ? `<button type="button" class="plan-act-btn" onclick="openPlanOverrideModal('${uidArg}')">${uiIcon('calendar', 'ui-ico-xs')} Verschieben</button>`
      : `<button type="button" class="plan-act-btn" onclick="undoPlanOverrideAction('${ovArg}')">${uiIcon('undo', 'ui-ico-xs')} Undo</button>`;
    return `<div class="plan-item-row plan-item-skipped">
      <div style="min-width:0;flex:1;">
        <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-bottom:2px;">${renderPlanStatusBadge(p)}</div>
        <strong class="plan-title-txt" style="font-size:12.5px;">${escHtml(p.Titel)}</strong>
      </div>
      <div class="plan-item-actions">${renderRunnaLinkBtn(p)}${actionBtn}</div>
    </div>`;
  }).join('');

  box.innerHTML = activeHtml + skippedHtml;
}

function renderUpcomingPlanList() {
  const el = document.getElementById('planList');
  if (!el || !STATE) return;
  const allPlans = STATE.plan || [];
  const shownPlans = UI_EXPAND.plan ? allPlans : allPlans.slice(0, 3);
  const planToggle = allPlans.length > 3
    ? `<button class="expand-toggle-btn" onclick="toggleExpandList('plan')">${UI_EXPAND.plan ? '▲ Auf nächste 3 reduzieren' : `+ Alle ${allPlans.length} Einheiten anzeigen (${allPlans.length - 3} weitere)`}</button>`
    : '';

  el.innerHTML = shownPlans.length ? shownPlans.map(pl => {
    const uidArg = escJsArg(pl.UID);
    const ovArg = escJsArg(pl.overrideId);
    const descLine = truncateTxt([pl.Ziel_Zone_Pace, pl.Beschreibung].filter(Boolean).join(' · '), 130);
    let actionsHtml = renderRunnaLinkBtn(pl);
    if (pl.isAutoIllnessSkip) {
      actionsHtml += `<button type="button" class="plan-act-btn" onclick="openPlanOverrideModal('${uidArg}')">${uiIcon('calendar', 'ui-ico-xs')} Verschieben</button>`;
    } else if (pl.isSkipped) {
      actionsHtml += `<button type="button" class="plan-act-btn" onclick="undoPlanOverrideAction('${ovArg}')">${uiIcon('undo', 'ui-ico-xs')} Undo</button>`;
    } else {
      actionsHtml += `<button type="button" class="plan-act-btn" onclick="openPlanOverrideModal('${uidArg}')">${uiIcon('swap', 'ui-ico-xs')} Anpassen</button>${pl.overrideId ? `<button type="button" class="plan-act-btn" onclick="undoPlanOverrideAction('${ovArg}')" title="Zurücksetzen">${uiIcon('undo', 'ui-ico-xs')}</button>` : ''}`;
    }
    return `<div class="list-item ${pl.isSkipped ? 'plan-item-skipped' : ''}" style="align-items:flex-start;">
      <div style="min-width:0;flex:1;">
        <div style="font-size:11px;color:var(--accent);font-weight:700;display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
          <span>${fmtDateDM(pl.Datum)} · ${escHtml(pl.Quelle)} · ${escHtml(pl.Kategorie)}</span>
          ${renderPlanStatusBadge(pl)}
        </div>
        <div class="plan-title-txt" style="font-weight:600;font-size:13px;margin-top:2px;">${escHtml(pl.Titel)}</div>
        ${descLine ? `<div style="font-size:11.5px;color:var(--muted);line-height:1.38;margin-top:1px;">${escHtml(descLine)}</div>` : ''}
      </div>
      <div class="plan-item-actions">${actionsHtml}</div>
    </div>`;
  }).join('') + planToggle : '<div style="font-size:12.5px;color:var(--muted);">Keine anstehenden Einheiten.</div>';
}

function openPlanOverrideModal(uid) {
  const item = findPlanItemByUid(uid);
  if (!item) return showToast('Einheit nicht gefunden.');
  const daySummaries = (STATE.analytics.planDaySummary || []).filter(d => d.datum !== item.Datum);
  const firstFree = daySummaries.find(d => d.activeCount === 0);
  const defaultMoveDate = firstFree ? firstFree.datum : (daySummaries[0] ? daySummaries[0].datum : '');
  const swapCandidates = (STATE.analytics.upcomingPlan || []).filter(p => !p.isSkipped && p.UID !== item.UID && p.Datum !== item.Datum);

  PO_DRAFT = {
    item,
    aktion: 'MOVE',
    zielDatum: defaultMoveDate,
    swapPartnerUid: swapCandidates.length ? swapCandidates[0].UID : '',
    grund: item.isAutoIllnessSkip ? 'Bauchgefühl / Pause' : (item.overrideReason || PLAN_OVERRIDE_REASONS[0]),
    notiz: item.isAutoIllnessSkip ? `Verschoben wegen Krankheit (${item.overrideReason || 'Genesung'})` : (item.overrideNote || '')
  };

  document.getElementById('poNote').value = PO_DRAFT.notiz;
  renderPlanOverrideModalBody();
  document.getElementById('planOverrideModal').style.display = 'flex';
}

function closePlanOverrideModal() { document.getElementById('planOverrideModal').style.display = 'none'; }
function setPlanOverrideAction(act) { if (!PO_DRAFT) return; PO_DRAFT.aktion = act; renderPlanOverrideModalBody(); }
function selectPlanMoveDate(ymd) { if (!PO_DRAFT || !ymd) return; PO_DRAFT.zielDatum = ymd; renderPlanOverrideModalBody(); }
function selectPlanSwapPartner(uid) { if (!PO_DRAFT) return; PO_DRAFT.swapPartnerUid = uid; renderPlanOverrideModalBody(); }
function selectPlanReason(reason) { if (!PO_DRAFT) return; PO_DRAFT.grund = reason; renderPlanOverrideModalBody(); }

function renderPlanOverrideModalBody() {
  if (!PO_DRAFT || !STATE) return;
  const item = PO_DRAFT.item, act = PO_DRAFT.aktion;

  document.getElementById('poModalTitle').innerHTML = `<span class="ico-inline">${uiIcon('swap', 'ui-ico-md')} Training flexibel anpassen</span>`;
  document.getElementById('poUnitSummary').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
      <span class="badge ${item.Quelle === 'Fixer Plan' ? 'b-dark' : 'b-beige'}">${escHtml(item.Quelle)} · ${fmtDateDM(item.Datum)}</span>
      ${(item.overrideId || item.isAutoIllnessSkip) ? renderPlanStatusBadge(item) : ''}
    </div>
    <strong style="font-size:13.5px;color:var(--text);">${escHtml(item.Titel)}</strong>
    ${item.Ziel_Zone_Pace ? `<div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${escHtml(item.Ziel_Zone_Pace)}</div>` : ''}`;

  document.querySelectorAll('#poActionRow .po-action-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.poAction === act));
  document.getElementById('poMoveSection').style.display = act === 'MOVE' ? 'block' : 'none';
  document.getElementById('poSwapSection').style.display = act === 'SWAP' ? 'block' : 'none';
  document.getElementById('poSkipHint').style.display = act === 'SKIP' ? 'block' : 'none';

  const daySummaries = (STATE.analytics.planDaySummary || []).filter(d => d.datum !== item.Datum).slice(0, 6);
  document.getElementById('poDayTilesGrid').innerHTML = daySummaries.map(d => {
    const isSelected = PO_DRAFT.zielDatum === d.datum;
    const isFree = d.activeCount === 0;
    const legWarn = d.hasLegLoad && item.isLegLoad;
    const cls = ['plan-day-tile', isSelected ? 'active' : (isFree ? 'free' : (legWarn ? 'leg-warn' : ''))].join(' ');
    const tag = isFree ? 'Frei' : (legWarn ? `${uiIcon('warn', 'ui-ico-xs')} Beinlast` : `${d.activeCount}×`);
    return `<button type="button" class="${cls}" onclick="selectPlanMoveDate('${d.datum}')">
      <div class="pdt-head"><span>${d.weekday} ${d.label}</span><span class="ico-inline" style="font-size:10px;">${tag}</span></div>
      <div class="pdt-sub">${escHtml(isFree ? 'Kein Training' : d.titles.join(', '))}</div>
    </button>`;
  }).join('');

  const customDateEl = document.getElementById('poCustomDate');
  if (customDateEl) customDateEl.value = PO_DRAFT.zielDatum || '';

  const swapList = (STATE.analytics.upcomingPlan || []).filter(p => !p.isSkipped && p.UID !== item.UID && p.Datum !== item.Datum).slice(0, 10);
  document.getElementById('poSwapTilesList').innerHTML = swapList.length
    ? swapList.map(p => {
        const isSel = PO_DRAFT.swapPartnerUid === p.UID;
        return `<button type="button" class="plan-swap-tile ${isSel ? 'active' : ''}" onclick="selectPlanSwapPartner('${escJsArg(p.UID)}')">
          <div style="min-width:0;flex:1;">
            <div style="font-weight:700;font-size:12.5px;">${fmtDateDM(p.Datum)} · ${escHtml(p.Titel)}</div>
            <div class="pst-meta">${escHtml(p.Quelle)} · ${escHtml(p.Ziel_Zone_Pace || p.Kategorie || '')}</div>
          </div>
          <span class="badge ${isSel ? 'b-green' : 'b-beige'}">${isSel ? uiIcon('check', 'ui-ico-xs') + ' Gewählt' : uiIcon('swap', 'ui-ico-xs') + ' Tausch'}</span>
        </button>`;
      }).join('')
    : '<div style="font-size:12.5px;color:var(--muted);padding:8px;">Keine anderen geplanten Einheiten im Zeitraum zum Tauschen gefunden.</div>';

  document.getElementById('poReasonChips').innerHTML = PLAN_OVERRIDE_REASONS.map(r =>
    `<button type="button" class="po-reason-chip ${PO_DRAFT.grund === r ? 'active' : ''}" onclick="selectPlanReason('${escJsArg(r)}')">${r}</button>`
  ).join('');

  const undoBtn = document.getElementById('poUndoBtn');
  if (undoBtn) {
    undoBtn.style.display = item.overrideId ? 'inline-flex' : 'none';
    undoBtn.innerHTML = `${uiIcon('undo', 'ui-ico-xs')} Auf Original zurücksetzen`;
  }
  const saveBtn = document.getElementById('poSaveBtn');
  if (saveBtn) {
    saveBtn.innerHTML = act === 'SKIP' ? `${uiIcon('skip', 'ui-ico-xs')} Skippen`
      : (act === 'SWAP' ? `${uiIcon('swap', 'ui-ico-xs')} Tauschen` : `${uiIcon('calendar', 'ui-ico-xs')} Verschieben`);
  }
}

function submitPlanOverride() {
  if (!PO_DRAFT) return;
  const item = PO_DRAFT.item, act = PO_DRAFT.aktion;
  const notiz = (document.getElementById('poNote')?.value || '').trim();
  const req = {
    sourceUid: item.UID, originalDate: item.Original_Datum || item.Datum, currentDate: item.Datum,
    aktion: act, zielDatum: '', grund: PO_DRAFT.grund || PLAN_OVERRIDE_REASONS[0], notiz, titelSnapshot: item.Titel
  };

  if (act === 'MOVE') {
    if (!PO_DRAFT.zielDatum || PO_DRAFT.zielDatum === item.Datum) return showToast('Bitte einen anderen Ziel-Tag auswählen.');
    req.zielDatum = PO_DRAFT.zielDatum;
  } else if (act === 'SWAP') {
    const partner = findPlanItemByUid(PO_DRAFT.swapPartnerUid);
    if (!partner) return showToast('Bitte eine Tausch-Einheit auswählen.');
    req.swapPartnerUid = partner.UID;
    req.swapPartnerOriginalDate = partner.Original_Datum || partner.Datum;
    req.swapPartnerCurrentDate = partner.Datum;
    req.swapPartnerTitle = partner.Titel;
  }

  // Modal sofort schließen (0 ms) und im Hintergrund speichern
  closePlanOverrideModal();
  setBgSyncIndicator(true, 'Plan...');
  showToast('Plan-Anpassung wird übernommen...', 2400);
  const reqDate = SELECTED_DATE;

  google.script.run
    .withSuccessHandler(d => {
      setBgSyncIndicator(false);
      const msg = act === 'SKIP' ? 'Einheit geskipt ✓'
        : (act === 'SWAP' ? 'Einheiten getauscht ✓' : `Auf ${fmtDateDM(req.zielDatum)} verschoben ✓`);
      applyBgDashboardUpdate(d, msg);
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler: ' + e.message, 6000);
    })
    .savePlanOverride(req, reqDate);
}

function triggerUndoFromModal() {
  if (!PO_DRAFT || !PO_DRAFT.item?.overrideId) return;
  undoPlanOverrideAction(PO_DRAFT.item.overrideId);
}

function undoPlanOverrideAction(overrideId) {
  if (!overrideId) return;
  closePlanOverrideModal();
  setBgSyncIndicator(true, 'Plan...');
  showToast('Stelle Originalplan wieder her...', 2400);
  const reqDate = SELECTED_DATE;
  google.script.run
    .withSuccessHandler(d => {
      setBgSyncIndicator(false);
      applyBgDashboardUpdate(d, 'Originalplan wiederhergestellt ✓');
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler: ' + e.message, 6000);
    })
    .undoPlanOverride(overrideId, reqDate);
}

/* ==================== KRANKHEITS-BANNER ==================== */
function confirmDeleteIllness(issueId, label) {
  if (!confirm(`Krankheits-Eintrag „${label}“ wirklich komplett löschen (Fehleintrag)?`)) return;
  setBgSyncIndicator(true, 'Lösche...');
  showToast('Lösche Fehleintrag...', 2400);
  const reqDate = SELECTED_DATE;
  google.script.run
    .withSuccessHandler(d => {
      setBgSyncIndicator(false);
      ILL_DRAFT = null; MC_DRAFT = null; MC_EDIT_OPEN = false; MC_PANEL_OPEN = false;
      applyBgDashboardUpdate(d, 'Fehleintrag gelöscht ✓');
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler: ' + e.message, 6000);
    })
    .deleteIllnessEntry(issueId, reqDate);
}

function renderActiveIssuesBannerHtml() {
  const active = STATE?.analytics?.activeIssues || [];
  if (!active.length) return '';
  return active.map(it => {
    const st = String(it.Status || 'Aktiv');
    const isAct = st.toLowerCase() === 'aktiv';
    const isRec = st.toLowerCase() === 'genesend';
    const startD = String(it.Start_Datum || SELECTED_DATE).slice(0, 10);
    const dayCount = Math.max(1, Math.floor((new Date(SELECTED_DATE + 'T12:00:00') - new Date(startD + 'T12:00:00')) / 86400000) + 1);
    const idArg = escJsArg(it.ID);
    const sympArg = escJsArg(it.Symptome_Region || it.Typ);
    const isRtpOpen = !!RTP_OPEN[it.ID];

    const rtpHtml = `
      <div class="rtp-header-row">
        <button type="button" class="rtp-toggle-btn" onclick="toggleRtpAdvice('${idArg}')">
          <span class="ico-inline">${uiIcon('clipboard', 'ui-ico-xs')} Genesungsplan ${isRtpOpen ? 'ausblenden' : 'anzeigen'}</span>
          <span>${isRtpOpen ? '▲' : '▼'}</span>
        </button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="triggerRefreshIllnessAdvice('${idArg}')">
          ${uiIcon('sync', 'ui-ico-xs')} Aktualisieren
        </button>
      </div>
      ${isRtpOpen ? `<div class="rtp-body">
        <div class="rtp-body-head">
          <span>Return-to-Play (Tag ${dayCount} · ${escHtml(it.Symptome_Region)})</span>
        </div>
        <div class="md-box">${it.Coach_Empfehlung ? safeParseMd(it.Coach_Empfehlung) : '<span style="color:var(--muted);">Wird erstellt...</span>'}</div>
      </div>` : ''}`;

    return `<div class="illness-active-banner ${isRec ? 'recovering' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
        <div style="min-width:0;flex:1;">
          <span class="badge ${isRec ? 'b-amber' : 'b-red'}">${isRec ? uiIcon('bandage', 'ui-ico-xs') + ' Genesend' : uiIcon('sick', 'ui-ico-xs') + ' Aktiv krank'} · Tag ${dayCount}</span>
          <div style="margin-top:4px;"><strong style="font-size:13.5px;">${escHtml(it.Typ)}: ${escHtml(it.Symptome_Region)}</strong></div>
          <div style="font-size:11px;color:var(--muted);margin-top:2px;">Seit ${fmtDateDM(startD)} · Stärke ${it.Schweregrad_1_10}/10 ${it.Notiz ? '· ' + escHtml(it.Notiz) : ''}</div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" onclick="confirmDeleteIllness('${idArg}','${sympArg}')">${uiIcon('trash', 'ui-ico-xs')}</button>
      </div>

      <div class="illness-seg-row">
        <button type="button" class="illness-seg-btn ${isAct ? 'active-red' : ''}" onclick="${isAct ? '' : `changeIllnessStatus('${idArg}','Aktiv')`}">Aktiv krank</button>
        <button type="button" class="illness-seg-btn ${isRec ? 'active-amber' : ''}" onclick="${isRec ? '' : `changeIllnessStatus('${idArg}','Genesend')`}">Genesend</button>
        <button type="button" class="illness-seg-btn" onclick="changeIllnessStatus('${idArg}','Erledigt')">Wieder gesund</button>
      </div>

      ${rtpHtml}
    </div>`;
  }).join('');
}

function renderResolvedTodayHtml() {
  const resolved = STATE?.analytics?.todayResolvedIssues || [];
  if (!resolved.length) return '';
  return resolved.map(it => {
    const idArg = escJsArg(it.ID);
    const sympArg = escJsArg(it.Symptome_Region || it.Typ);
    return `<div class="illness-resolved-bar">
      <span class="ico-inline">${uiIcon('check', 'ui-ico-xs')} <strong>Heute gesund gemeldet:</strong> ${escHtml(it.Symptome_Region)}</span>
      <div style="display:flex;gap:5px;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost btn-sm" onclick="changeIllnessStatus('${idArg}','Genesend')">Doch genesend</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="changeIllnessStatus('${idArg}','Aktiv')">Doch krank</button>
        <button type="button" class="btn btn-danger btn-sm" onclick="confirmDeleteIllness('${idArg}','${sympArg}')">${uiIcon('trash', 'ui-ico-xs')}</button>
      </div>
    </div>`;
  }).join('');
}

/* ==================== 0-MS TÄGLICHE KRANKHEITS-VERLAUFSABFRAGE ==================== */
function parseExistingIllnessSymptoms(rawStr) {
  const tokens = String(rawStr || '').split(/[,;+]+/).map(s => s.trim()).filter(Boolean);
  const chips = [], custom = [];
  tokens.forEach(tok => {
    const hit = ILLNESS_SHORTCUTS.find(sc => sc.toLowerCase() === tok.toLowerCase());
    if (hit) { if (!chips.includes(hit)) chips.push(hit); }
    else if (tok.toLowerCase() !== 'krankheit') { custom.push(tok); }
  });
  return { chips, customText: custom.join(', ') };
}

function initIllnessCheckinDraft() {
  if (ILL_DRAFT && ILL_DRAFT._date === SELECTED_DATE) return ILL_DRAFT;
  const iss = (STATE?.analytics?.activeIssues || [])[0] || {};
  const tfDet = STATE?.analytics?.tagesformToday?.details || {};
  const parsed = parseExistingIllnessSymptoms(iss.Symptome_Region);
  const noteLow = String(iss.Notiz || '').toLowerCase();
  const detectedNeck = noteLow.includes('unter dem hals') ? 'unter_hals' : 'ueber_hals';
  const detectedFever = noteLow.includes('> 38') ? 'fieber' : (noteLow.includes('37,5–38') || noteLow.includes('erhöht') ? 'erhoeht' : 'nein');
  if (tfDet.kopfschmerzen && !parsed.chips.includes('Kopfschmerzen')) parsed.chips.push('Kopfschmerzen');

  ILL_DRAFT = {
    _date: SELECTED_DATE,
    issueId: iss.ID || '',
    status: String(iss.Status || 'Aktiv') === 'Genesend' ? 'Genesend' : 'Aktiv',
    symptome_chips: parsed.chips,
    symptome_text: parsed.customText,
    neck_check: tfDet.neck_check || detectedNeck,
    fieber: tfDet.fieber || detectedFever,
    schweregrad: Number(iss.Schweregrad_1_10 || 4),
    schmerzfrei: tfDet.schmerzfrei !== false,
    schmerz_punkte: Array.isArray(tfDet.schmerz_punkte) ? [...tfDet.schmerz_punkte] : [],
    schmerz_staerke: Number(tfDet.schmerz_staerke || 3),
    schmerz_text: String(tfDet.schmerz_text || ''),
    notiz: ''
  };
  return ILL_DRAFT;
}

function setIllDraftVal(field, val) { initIllnessCheckinDraft()[field] = val; renderMorningCheckinSection(); }
function toggleIllDraftArray(field, val) {
  const d = initIllnessCheckinDraft();
  const arr = d[field] || [];
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  d[field] = arr;
  renderMorningCheckinSection();
}
function toggleIllPainBool() {
  const d = initIllnessCheckinDraft();
  d.schmerzfrei = !d.schmerzfrei;
  if (d.schmerzfrei) { d.schmerz_punkte = []; d.schmerz_staerke = 0; d.schmerz_text = ''; }
  else if (!d.schmerz_staerke) d.schmerz_staerke = 3;
  renderMorningCheckinSection();
}

function submitDailyIllnessCheckin() {
  const d = initIllnessCheckinDraft();
  const reqDate = SELECTED_DATE;
  const payload = {
    issueId: d.issueId,
    status: d.status,
    symptome_chips: d.symptome_chips || [],
    symptome_text: String(d.symptome_text || '').trim(),
    neck_check: d.neck_check || 'ueber_hals',
    fieber: d.fieber || 'nein',
    schweregrad: Number(d.schweregrad || 3),
    kopfschmerzen: (d.symptome_chips || []).includes('Kopfschmerzen'),
    schmerzfrei: !!d.schmerzfrei,
    schmerz_punkte: d.schmerzfrei ? [] : (d.schmerz_punkte || []),
    schmerz_staerke: d.schmerzfrei ? 0 : (Number(d.schmerz_staerke) || 3),
    schmerz_text: d.schmerzfrei ? '' : String(d.schmerz_text || '').trim(),
    notiz: String(d.notiz || '').trim()
  };

  // 0-ms optimistisches UI-Update
  if (STATE && STATE.analytics) {
    const a = STATE.analytics;
    const sympStr = [...payload.symptome_chips, payload.symptome_text].filter(Boolean).join(', ');
    if (payload.status === 'Erledigt') {
      a.activeIssues = [];
      STATE.hasActiveIllness = false;
      a.needsIllnessCheckinGate = false;
      a.needsCheckinGate = true;
      a.tagesformToday = null;
      a.hasDailyCheckinDone = false;
    } else {
      if (a.activeIssues && a.activeIssues.length) {
        a.activeIssues[0].Status = payload.status;
        if (sympStr) a.activeIssues[0].Symptome_Region = sympStr;
        a.activeIssues[0].Schweregrad_1_10 = payload.schweregrad;
      }
      STATE.hasActiveIllness = payload.status === 'Aktiv';
      a.needsIllnessCheckinGate = false;
      a.needsCheckinGate = false;
      a.hasDailyCheckinDone = true;
      a.tagesformToday = {
        Datum: reqDate, isIllnessOnly: true, Notiz: payload.notiz,
        details: { illness_only: true, krank: payload.status === 'Aktiv', kopfschmerzen: payload.kopfschmerzen, schmerzfrei: payload.schmerzfrei, schmerz_punkte: payload.schmerz_punkte, schmerz_staerke: payload.schmerz_staerke, schmerz_text: payload.schmerz_text, illness_followup: payload.status }
      };
    }
    ILL_DRAFT = null;
    MC_DRAFT = null;
    MC_EDIT_OPEN = false;
    MC_PANEL_OPEN = false;
    renderMorningCheckinSection();
    renderTagesformHeaderPill();
  }

  setBgSyncIndicator(true, 'Speichert...');
  showToast(payload.status === 'Erledigt' ? 'Wieder gesund ✓ – Tagesform freigeschaltet!' : 'Verlauf gespeichert ✓ · Genesungsplan läuft im Hintergrund...', 2600);

  // Stufe 1: Blitz-Speichern ins Sheet (~0,5 s)
  google.script.run
    .withSuccessHandler(res => {
      if (res && res.dashboard) applyBgDashboardUpdate(res.dashboard);
      if (res && res.status !== 'Erledigt' && res.needsRtpRefresh) {
        setBgSyncIndicator(true, 'KI-Plan...');
        // Stufe 2: KI-Plan & Ampel still im Hintergrund
        google.script.run
          .withSuccessHandler(aiRes => {
            setBgSyncIndicator(false);
            if (aiRes && aiRes.dashboard) applyBgDashboardUpdate(aiRes.dashboard, 'Genesungsplan & Ampel aktualisiert ✓');
          })
          .withFailureHandler(() => setBgSyncIndicator(false))
          .runPostCheckinAiAsync(reqDate, true, res.issueId || payload.issueId);
      } else {
        setBgSyncIndicator(false);
      }
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Speicherfehler (wird beim nächsten Sync nachgeholt): ' + e.message, 6000);
    })
    .saveDailyIllnessCheckinFast(payload, reqDate);
}

/* ==================== 0-MS REGULÄRER MORGEN-CHECK-IN ==================== */
function initMorningDraft() {
  if (MC_DRAFT && MC_DRAFT._date === SELECTED_DATE) return MC_DRAFT;
  const tf = STATE?.analytics?.tagesformToday;
  const d = (tf && !tf.isIllnessOnly && tf.details) ? tf.details : {};
  MC_DRAFT = {
    _date: SELECTED_DATE,
    energie: Number(d.energie || 4),
    muedigkeit: Number(d.muedigkeit || 4),
    stimmung: Number(d.stimmung || 4),
    koerper: Number(d.koerper || 4),
    kopfschmerzen: !!d.kopfschmerzen,
    followup_status: String(d.followup_status || ''),
    schmerzfrei: d.schmerzfrei !== false,
    schmerz_punkte: Array.isArray(d.schmerz_punkte) ? [...d.schmerz_punkte] : [],
    schmerz_staerke: Number(d.schmerz_staerke || 3),
    schmerz_charakter: Array.isArray(d.schmerz_charakter) ? [...d.schmerz_charakter] : [],
    schmerz_text: String(d.schmerz_text || ''),
    krank: !!d.krank,
    krank_bilder: Array.isArray(d.krank_bilder) ? [...d.krank_bilder] : [],
    krank_text: String(d.krank_text || ''),
    neck_check: String(d.neck_check || 'ueber_hals'),
    fieber: String(d.fieber || 'nein'),
    krank_staerke: Number(d.krank_staerke || 5),
    symptom_beginn: String(d.symptom_beginn || SELECTED_DATE),
    krank_notiz: String(d.krank_notiz || ''),
    notiz: String((tf && !tf.isIllnessOnly) ? (tf.Notiz || '') : '')
  };
  return MC_DRAFT;
}

function openQuickSickReport() {
  MC_PANEL_OPEN = true;
  MC_EDIT_OPEN = true;
  const d = initMorningDraft();
  d.krank = true;
  renderMorningCheckinSection();
  setTimeout(() => {
    const target = document.getElementById('sickSubpanel') || document.getElementById('morningCheckinCard');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 60);
}

function toggleMorningCheckinEditor() {
  MC_PANEL_OPEN = true;
  MC_EDIT_OPEN = !MC_EDIT_OPEN;
  renderMorningCheckinSection();
}

function openMorningCheckinEditor() {
  MC_PANEL_OPEN = true;
  renderMorningCheckinSection();
  const el = document.getElementById('morningCheckinCard');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function setMcVal(field, val) { initMorningDraft()[field] = val; renderMorningCheckinSection(); }
function toggleMcBool(field) { const d = initMorningDraft(); d[field] = !d[field]; renderMorningCheckinSection(); }
function toggleMcArrayItem(field, val) {
  const d = initMorningDraft();
  const arr = d[field] || [];
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  d[field] = arr;
  renderMorningCheckinSection();
}

function setMcFollowup(statusVal) {
  const d = initMorningDraft();
  const fu = STATE?.analytics?.pendingPainFollowup;
  d.followup_status = statusVal;
  if (statusVal === 'weg') { d.schmerzfrei = true; d.schmerz_punkte = []; d.schmerz_staerke = 0; d.schmerz_text = ''; }
  else if (statusVal === 'besser') { d.schmerzfrei = true; }
  else if (statusVal === 'unveraendert' || statusVal === 'staerker') {
    d.schmerzfrei = false;
    if (fu && Array.isArray(fu.schmerz_punkte) && fu.schmerz_punkte.length && !d.schmerz_punkte.length) d.schmerz_punkte = [...fu.schmerz_punkte];
    const prevSev = Number(fu?.schmerz || 4);
    d.schmerz_staerke = statusVal === 'staerker' ? Math.min(10, prevSev + 1) : prevSev;
  }
  renderMorningCheckinSection();
}

function buildScale5Html(field, title, lowLbl, highLbl, curVal) {
  const btns = [1, 2, 3, 4, 5].map(n => {
    const tone = n <= 2 ? 's-low' : (n === 3 ? 's-mid' : 's-high');
    return `<button type="button" class="scale5-btn ${curVal === n ? 'active ' + tone : ''}" onclick="setMcVal('${field}', ${n})">${n}</button>`;
  }).join('');
  return `<div class="checkin-scale-item">
    <div class="checkin-scale-head"><span>${title}</span><span class="badge b-beige">${curVal}/5</span></div>
    <div class="scale5-grid">${btns}</div>
    <div class="scale5-meta"><span>${lowLbl}</span><span>${highLbl}</span></div>
  </div>`;
}

function buildIllnessUpdateFormHtml(iss, isGateMode) {
  const d = initIllnessCheckinDraft();
  const startD = String(iss.Start_Datum || SELECTED_DATE).slice(0, 10);
  const dayCount = Math.max(1, Math.floor((new Date(SELECTED_DATE + 'T12:00:00') - new Date(startD + 'T12:00:00')) / 86400000) + 1);

  const sympChips = ILLNESS_SHORTCUTS.map(s =>
    `<button type="button" class="pain-chip ${d.symptome_chips.includes(s) ? 'active' : ''}" onclick="toggleIllDraftArray('symptome_chips','${escJsArg(s)}')">${s}</button>`
  ).join('');
  const sevBtns = [1,2,3,4,5,6,7,8,9,10].map(n =>
    `<button type="button" class="rpe-btn ${d.schweregrad === n ? 'active rpe-hard' : ''}" onclick="setIllDraftVal('schweregrad',${n})">${n}</button>`
  ).join('');

  let orthoHtml = '';
  if (!d.schmerzfrei) {
    const pChips = PAIN_SHORTCUTS.map(p =>
      `<button type="button" class="pain-chip ${d.schmerz_punkte.includes(p) ? 'active' : ''}" onclick="toggleIllDraftArray('schmerz_punkte','${escJsArg(p)}')">${p}</button>`
    ).join('');
    const pSevBtns = [1,2,3,4,5,6,7,8,9,10].map(n =>
      `<button type="button" class="rpe-btn ${d.schmerz_staerke === n ? 'active rpe-hard' : ''}" onclick="setIllDraftVal('schmerz_staerke',${n})">${n}</button>`
    ).join('');
    orthoHtml = `<div class="checkin-subpanel" style="margin-top:8px;">
      <span class="fb-section-label">Welche Gelenk- oder Muskelschmerzen sind dazugekommen?</span>
      <div class="pain-chips">${pChips}</div>
      <input type="text" value="${escHtml(d.schmerz_text)}" placeholder="Genaue Stelle (optional)" oninput="ILL_DRAFT.schmerz_text=this.value" style="margin-top:8px;">
      <span class="fb-section-label">Schmerzstärke (1–10)</span>
      <div class="rpe-grid">${pSevBtns}</div>
    </div>`;
  }

  return `<div class="illness-gate-box">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <div style="min-width:0;flex:1;">
        <span class="badge b-amber">${uiIcon('clipboard', 'ui-ico-xs')} ${isGateMode ? 'Gesundheits-Update' : 'Verlauf aktualisieren'} · Tag ${dayCount}</span>
        <div style="margin-top:4px;"><strong style="font-size:13.5px;">Wie ist dein aktueller Stand?</strong></div>
        <div style="font-size:11px;color:var(--muted);margin-top:2px;">Seit ${fmtDateDM(startD)} (${escHtml(iss.Symptome_Region)}).</div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" onclick="confirmDeleteIllness('${escJsArg(iss.ID)}','${escJsArg(iss.Symptome_Region)}')">${uiIcon('trash', 'ui-ico-xs')}</button>
    </div>

    <div class="illness-seg-row" style="margin-bottom:9px;">
      <button type="button" class="illness-seg-btn ${d.status === 'Aktiv' ? 'active-red' : ''}" onclick="setIllDraftVal('status','Aktiv')">Noch krank</button>
      <button type="button" class="illness-seg-btn ${d.status === 'Genesend' ? 'active-amber' : ''}" onclick="setIllDraftVal('status','Genesend')">Genesend</button>
      <button type="button" class="illness-seg-btn ${d.status === 'Erledigt' ? 'active-green' : ''}" onclick="setIllDraftVal('status','Erledigt')">Wieder gesund</button>
    </div>

    ${d.status !== 'Erledigt' ? `
      <span class="fb-section-label">Aktuelle Symptome</span>
      <div class="pain-chips">${sympChips}</div>
      <input type="text" value="${escHtml(d.symptome_text)}" placeholder="Weitere Symptome (optional)" oninput="ILL_DRAFT.symptome_text=this.value" style="margin-top:7px;">

      <span class="fb-section-label">Neck-Check & Temperatur</span>
      <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px;">
        <button type="button" class="pain-chip amber-chip ${d.neck_check === 'ueber_hals' ? 'active' : ''}" onclick="setIllDraftVal('neck_check','ueber_hals')">Über dem Hals</button>
        <button type="button" class="pain-chip ${d.neck_check === 'unter_hals' ? 'active' : ''}" onclick="setIllDraftVal('neck_check','unter_hals')">Unter dem Hals / Ganzkörper</button>
        <button type="button" class="pain-chip pain-free ${d.fieber === 'nein' ? 'active' : ''}" onclick="setIllDraftVal('fieber','nein')">Kein Fieber</button>
        <button type="button" class="pain-chip amber-chip ${d.fieber === 'erhoeht' ? 'active' : ''}" onclick="setIllDraftVal('fieber','erhoeht')">Erhöht</button>
        <button type="button" class="pain-chip ${d.fieber === 'fieber' ? 'active' : ''}" onclick="setIllDraftVal('fieber','fieber')">Fieber</button>
      </div>

      <span class="fb-section-label">Symptomstärke (1–10)</span>
      <div class="rpe-grid" style="margin-bottom:9px;">${sevBtns}</div>

      <div class="checkin-toggles" style="margin-top:4px;">
        <button type="button" class="pain-chip ${d.schmerzfrei ? 'pain-free active' : 'active'}" onclick="toggleIllPainBool()">
          ${d.schmerzfrei ? uiIcon('check', 'ui-ico-xs') + ' Bewegungsapparat frei' : uiIcon('warn', 'ui-ico-xs') + ' Gelenk-/Muskelschmerz'}
        </button>
      </div>
      ${orthoHtml}
    ` : `<div class="ico-inline" style="font-size:12px;color:var(--green);margin-bottom:9px;">${uiIcon('check', 'ui-ico-xs')} Beendet die Krankheit und öffnet direkt deinen normalen Check-in.</div>`}

    <input type="text" value="${escHtml(d.notiz)}" placeholder="Kurze Notiz (optional)" oninput="ILL_DRAFT.notiz=this.value" style="margin-top:7px;">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <button type="button" class="btn" onclick="submitDailyIllnessCheckin()">${uiIcon('check', 'ui-ico-xs')} ${d.status === 'Erledigt' ? 'Als gesund speichern' : 'Sofort speichern'}</button>
      ${!isGateMode ? `<button type="button" class="btn btn-ghost btn-sm" onclick="toggleMorningCheckinEditor()">Abbrechen</button>` : ''}
    </div>
  </div>`;
}

function renderMorningCheckinSection() {
  const card = document.getElementById('morningCheckinCard');
  const box = document.getElementById('morningCheckinBox');
  const editBtn = document.getElementById('morningCheckinEditBtn');
  const quickSickBtn = document.getElementById('quickSickBtn');
  const titleEl = document.getElementById('morningCheckinTitle');
  if (!box || !card || !STATE) return;

  const a = STATE.analytics;
  const tf = a.tagesformToday;
  const selLabel = fmtDateDM(STATE.selectedDate);
  const hasOpenIllness = (a.activeIssues || []).length > 0;
  const activeBannerHtml = renderActiveIssuesBannerHtml();
  const resolvedTodayHtml = renderResolvedTodayHtml();

  // 1. KRANKHEITS-MODUS
  if (hasOpenIllness) {
    const iss = a.activeIssues[0];
    const startD = String(iss.Start_Datum || SELECTED_DATE).slice(0, 10);
    const dayCount = Math.max(1, Math.floor((new Date(SELECTED_DATE + 'T12:00:00') - new Date(startD + 'T12:00:00')) / 86400000) + 1);
    const isRec = String(iss.Status || '').toLowerCase() === 'genesend';
    if (quickSickBtn) quickSickBtn.style.display = 'none';

    if (a.needsIllnessCheckinGate || MC_EDIT_OPEN) {
      card.classList.remove('checkin-compact');
      titleEl.textContent = `Gesundheits-Update (${selLabel} · Tag ${dayCount})`;
      editBtn.style.display = a.needsIllnessCheckinGate ? 'none' : 'inline-flex';
      editBtn.innerHTML = '✕';
      box.innerHTML = buildIllnessUpdateFormHtml(iss, a.needsIllnessCheckinGate);
      return;
    }

    if (!MC_PANEL_OPEN) {
      card.classList.add('checkin-compact');
      const sympShort = truncateTxt(iss.Symptome_Region, 42);
      box.innerHTML = `<div class="status-strip-row" onclick="toggleMorningPanel(true)">
        <div class="status-strip-main">
          <span class="badge ${isRec ? 'b-amber' : 'b-red'}">${isRec ? uiIcon('bandage', 'ui-ico-xs') + ' Genesend' : uiIcon('sick', 'ui-ico-xs') + ' Krank'} · Tag ${dayCount}</span>
          <span><strong>${escHtml(sympShort)}</strong> (${iss.Schweregrad_1_10}/10)</span>
        </div>
        <div class="status-strip-actions"><span class="btn btn-ghost btn-sm" style="pointer-events:none;">Plan ▾</span></div>
      </div>`;
      return;
    }

    card.classList.remove('checkin-compact');
    titleEl.textContent = `Gesundheitsstatus (${selLabel} · Tag ${dayCount})`;
    editBtn.style.display = 'inline-flex';
    editBtn.innerHTML = `${uiIcon('edit', 'ui-ico-xs')} Symptome`;

    const d = tf?.details || {};
    const painPts = [...(d.schmerz_punkte || []), d.schmerz_text || ''].filter(Boolean);
    const pills = [
      `<span class="badge b-beige">Krankheits-Modus</span>`,
      d.kopfschmerzen ? `<span class="badge b-amber">${uiIcon('warn', 'ui-ico-xs')} Kopf</span>` : '',
      d.schmerzfrei === false
        ? `<span class="badge b-red">${uiIcon('warn', 'ui-ico-xs')} ${escHtml(painPts.join(', '))} (${d.schmerz_staerke || 3}/10)</span>`
        : `<span class="badge b-green">${uiIcon('check', 'ui-ico-xs')} Schmerzfrei</span>`
    ].filter(Boolean).join(' ');

    box.innerHTML = activeBannerHtml + resolvedTodayHtml + `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">${pills}</div>
        <button type="button" class="btn btn-ghost btn-sm" onclick="toggleMorningPanel(false)">▲</button>
      </div>`;
    return;
  }

  // 2. VERGANGENER TAG OHNE CHECK-IN → AUTOMATISCHER STANDARD-FALLBACK (KOMPAKT)
  if (a.usedDefaultCheckinFallback && !MC_EDIT_OPEN) {
    card.classList.add('checkin-compact');
    if (quickSickBtn) quickSickBtn.style.display = 'none';
    box.innerHTML = `<div class="status-strip-row" onclick="toggleMorningCheckinEditor()">
      <div class="status-strip-main">
        <span class="badge b-beige">${uiIcon('check', 'ui-ico-xs')} Standardwerte (automatisch)</span>
        <span style="color:var(--muted);">Auto-Supplements aktiv · Normal & schmerzfrei</span>
      </div>
      <div class="status-strip-actions"><span class="btn btn-ghost btn-sm" style="pointer-events:none;">Nachtragen</span></div>
    </div>`;
    return;
  }

  // 3. GESUND-MODUS: REGULÄRER MORGEN-CHECK-IN
  const hasHealthyCheckin = !!(tf && !tf.isIllnessOnly);
  const showForm = !hasHealthyCheckin || MC_EDIT_OPEN;

  if (!showForm && hasHealthyCheckin && !MC_PANEL_OPEN) {
    card.classList.add('checkin-compact');
    const d = tf.details || {};
    const painPts = [...(d.schmerz_punkte || []), d.schmerz_text || ''].filter(Boolean);
    const eVal = d.energie || tf.Energie_1_5;
    const fVal = d.muedigkeit || tf.Energie_1_5;
    const bVal = d.koerper || 3;
    const toneCls = (Number(eVal) <= 2 || Number(fVal) <= 2 || d.kopfschmerzen || d.schmerzfrei === false) ? 'b-amber' : 'b-green';
    const painTag = d.schmerzfrei === false
      ? `<span class="badge b-red">${uiIcon('warn', 'ui-ico-xs')} ${escHtml(truncateTxt(painPts.join(', '), 24))} (${d.schmerz_staerke || 3}/10)</span>`
      : `<span class="badge b-green">${uiIcon('check', 'ui-ico-xs')} Frei</span>`;

    box.innerHTML = `<div class="status-strip-row" onclick="toggleMorningPanel(true)">
      <div class="status-strip-main">
        <span class="badge ${toneCls}">${uiIcon('zap', 'ui-ico-xs')} E ${eVal}/5 · F ${fVal}/5 · B ${bVal}/5</span>
        ${painTag}
        ${d.kopfschmerzen ? `<span class="badge b-amber">${uiIcon('warn', 'ui-ico-xs')} Kopf</span>` : ''}
      </div>
      <div class="status-strip-actions"><span class="btn btn-ghost btn-sm" style="pointer-events:none;">Details ▾</span></div>
    </div>`;
    return;
  }

  card.classList.remove('checkin-compact');
  titleEl.textContent = hasHealthyCheckin
    ? `Tagesform (${selLabel})`
    : (a.isIllnessOnlyCheckin ? `Wieder gesund – Tagesform (${selLabel})` : `Morgen-Check-in (${selLabel})`);
  editBtn.style.display = (hasHealthyCheckin || a.usedDefaultCheckinFallback) ? 'inline-flex' : 'none';
  editBtn.innerHTML = MC_EDIT_OPEN ? '✕' : `${uiIcon('edit', 'ui-ico-xs')} Bearbeiten`;
  if (quickSickBtn) quickSickBtn.style.display = (hasHealthyCheckin && !MC_EDIT_OPEN) ? 'inline-flex' : 'none';

  if (!showForm && hasHealthyCheckin) {
    const d = tf.details || {};
    const painPts = [...(d.schmerz_punkte || []), d.schmerz_text || ''].filter(Boolean);
    const pills = [
      `<span class="badge ${d.energie <= 2 ? 'b-amber' : 'b-green'}">Energie ${d.energie || tf.Energie_1_5}/5</span>`,
      `<span class="badge ${d.muedigkeit <= 2 ? 'b-amber' : 'b-green'}">Frische ${d.muedigkeit || tf.Energie_1_5}/5</span>`,
      `<span class="badge ${d.stimmung <= 2 ? 'b-amber' : 'b-green'}">Stimmung ${d.stimmung || tf.Stimmung_1_5}/5</span>`,
      `<span class="badge ${d.koerper <= 2 ? 'b-amber' : 'b-green'}">Beine ${d.koerper || 3}/5</span>`,
      d.kopfschmerzen ? `<span class="badge b-amber">${uiIcon('warn', 'ui-ico-xs')} Kopfschmerzen</span>` : '',
      d.schmerzfrei === false
        ? `<span class="badge b-red">${uiIcon('warn', 'ui-ico-xs')} ${escHtml(painPts.join(', '))} (${d.schmerz_staerke || 3}/10)</span>`
        : `<span class="badge b-green">${uiIcon('check', 'ui-ico-xs')} Schmerzfrei</span>`
    ].filter(Boolean).join(' ');

    box.innerHTML = resolvedTodayHtml + `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">${pills}</div>
        <button type="button" class="btn btn-ghost btn-sm" onclick="toggleMorningPanel(false)">▲</button>
      </div>
      ${tf.Notiz ? `<div style="font-size:12px;color:var(--muted);margin-top:5px;">Notiz: ${escHtml(tf.Notiz)}</div>` : ''}`;
    return;
  }

  const d = initMorningDraft();
  let followupHtml = '';
  const fu = a.pendingPainFollowup;
  if (fu) {
    followupHtml = `<div class="pain-followup-box">
      <div class="ico-inline" style="font-size:12px;font-weight:700;color:var(--amber);margin-bottom:3px;">${uiIcon('search', 'ui-ico-xs')} Rückfrage vom ${fmtDateDM(fu.datum)}: ${escHtml(fu.region)} (${fu.schmerz}/10)</div>
      <div class="pain-chips">
        <button type="button" class="pain-chip pain-free ${d.followup_status === 'weg' ? 'active' : ''}" onclick="setMcFollowup('weg')">Komplett weg</button>
        <button type="button" class="pain-chip amber-chip ${d.followup_status === 'besser' ? 'active' : ''}" onclick="setMcFollowup('besser')">Besser</button>
        <button type="button" class="pain-chip ${d.followup_status === 'unveraendert' ? 'active' : ''}" onclick="setMcFollowup('unveraendert')">Unverändert</button>
        <button type="button" class="pain-chip ${d.followup_status === 'staerker' ? 'active' : ''}" onclick="setMcFollowup('staerker')">Stärker</button>
      </div>
    </div>`;
  }

  let painPanelHtml = '';
  if (!d.schmerzfrei) {
    const pChips = PAIN_SHORTCUTS.map(p => `<button type="button" class="pain-chip ${d.schmerz_punkte.includes(p) ? 'active' : ''}" onclick="toggleMcArrayItem('schmerz_punkte','${p}')">${p}</button>`).join('');
    const charChips = PAIN_CHARACTERS.map(c => `<button type="button" class="pain-chip amber-chip ${d.schmerz_charakter.includes(c) ? 'active' : ''}" onclick="toggleMcArrayItem('schmerz_charakter','${c}')">${c}</button>`).join('');
    const sevBtns = [1,2,3,4,5,6,7,8,9,10].map(n => `<button type="button" class="rpe-btn ${d.schmerz_staerke === n ? 'active rpe-hard' : ''}" onclick="setMcVal('schmerz_staerke',${n})">${n}</button>`).join('');
    painPanelHtml = `<div class="checkin-subpanel">
      <span class="fb-section-label">Wo zwickt es?</span>
      <div class="pain-chips">${pChips}</div>
      <input type="text" value="${escHtml(d.schmerz_text)}" placeholder="Stelle / Beschreibung (optional)" oninput="MC_DRAFT.schmerz_text=this.value" style="margin-top:7px;">
      <span class="fb-section-label">Stärke (1–10)</span>
      <div class="rpe-grid">${sevBtns}</div>
      <span class="fb-section-label">Charakter</span>
      <div class="pain-chips">${charChips}</div>
    </div>`;
  }

  let sickPanelHtml = '';
  if (d.krank) {
    const iChips = ILLNESS_SHORTCUTS.map(s => `<button type="button" class="pain-chip ${d.krank_bilder.includes(s) ? 'active' : ''}" onclick="toggleMcArrayItem('krank_bilder','${s}')">${s}</button>`).join('');
    const kSevBtns = [1,2,3,4,5,6,7,8,9,10].map(n => `<button type="button" class="rpe-btn ${d.krank_staerke === n ? 'active rpe-hard' : ''}" onclick="setMcVal('krank_staerke',${n})">${n}</button>`).join('');
    sickPanelHtml = `<div id="sickSubpanel" class="checkin-subpanel sub-red">
      <span class="fb-section-label ico-inline" style="color:var(--red);">${uiIcon('sick', 'ui-ico-xs')} Symptome (Training wird heute automatisch geskipt)</span>
      <div class="pain-chips">${iChips}</div>
      <input type="text" value="${escHtml(d.krank_text)}" placeholder="Weitere Symptome (optional)" oninput="MC_DRAFT.krank_text=this.value" style="margin-top:7px;">
      <span class="fb-section-label">Neck-Check & Temperatur</span>
      <div style="display:flex;gap:5px;flex-wrap:wrap;">
        <button type="button" class="pain-chip amber-chip ${d.neck_check === 'ueber_hals' ? 'active' : ''}" onclick="setMcVal('neck_check','ueber_hals')">Über dem Hals</button>
        <button type="button" class="pain-chip ${d.neck_check === 'unter_hals' ? 'active' : ''}" onclick="setMcVal('neck_check','unter_hals')">Unter dem Hals / Ganzkörper</button>
        <button type="button" class="pain-chip pain-free ${d.fieber === 'nein' ? 'active' : ''}" onclick="setMcVal('fieber','nein')">Kein Fieber</button>
        <button type="button" class="pain-chip amber-chip ${d.fieber === 'erhoeht' ? 'active' : ''}" onclick="setMcVal('fieber','erhoeht')">Erhöht</button>
        <button type="button" class="pain-chip ${d.fieber === 'fieber' ? 'active' : ''}" onclick="setMcVal('fieber','fieber')">Fieber</button>
      </div>
      <span class="fb-section-label">Stärke (1–10)</span>
      <div class="rpe-grid">${kSevBtns}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:7px;margin-top:8px;">
        <div class="field-group"><label class="field-label">Symptombeginn</label><input type="date" value="${escHtml(d.symptom_beginn)}" max="${STATE.realToday}" onchange="MC_DRAFT.symptom_beginn=this.value" style="margin-bottom:0;"></div>
        <div class="field-group"><label class="field-label">Notiz / Meds</label><input type="text" value="${escHtml(d.krank_notiz)}" placeholder="Optional" oninput="MC_DRAFT.krank_notiz=this.value" style="margin-bottom:0;"></div>
      </div>
    </div>`;
  }

  box.innerHTML = resolvedTodayHtml + followupHtml + `
    <div class="checkin-toggles" style="margin-top:0;">
      <button type="button" class="pain-chip ${d.krank ? 'active' : 'pain-free active'}" onclick="toggleMcBool('krank')">${d.krank ? uiIcon('sick', 'ui-ico-xs') + ' Krank (Stopp)' : uiIcon('check', 'ui-ico-xs') + ' Gesund'}</button>
      <button type="button" class="pain-chip ${d.schmerzfrei ? 'pain-free active' : 'active'}" onclick="toggleMcBool('schmerzfrei')">${d.schmerzfrei ? uiIcon('check', 'ui-ico-xs') + ' Schmerzfrei' : uiIcon('warn', 'ui-ico-xs') + ' Schmerz aktiv'}</button>
      ${!d.krank ? `<button type="button" class="pain-chip amber-chip ${d.kopfschmerzen ? 'active' : ''}" onclick="toggleMcBool('kopfschmerzen')">${uiIcon('warn', 'ui-ico-xs')} Kopfschmerzen</button>` : ''}
    </div>

    ${!d.krank ? `<div class="checkin-scales-grid">
      ${buildScale5Html('energie', '1. Energie', 'Erschöpft', 'Top fit', d.energie)}
      ${buildScale5Html('muedigkeit', '2. Frische / Schlaf', 'Gerädert', 'Hellwach', d.muedigkeit)}
      ${buildScale5Html('stimmung', '3. Stimmung', 'Gestresst', 'Fokussiert', d.stimmung)}
      ${buildScale5Html('koerper', '4. Beine / Körper', 'Sehr schwer', 'Frisch', d.koerper)}
    </div>` : ''}

    ${painPanelHtml}
    ${sickPanelHtml}

    <input type="text" value="${escHtml(d.notiz)}" placeholder="Kurze Notiz (optional)" oninput="MC_DRAFT.notiz=this.value" style="margin-top:8px;">
    <button type="button" class="btn" onclick="submitMorningCheckin()">${uiIcon('check', 'ui-ico-xs')} ${d.krank ? 'Krankheit melden & speichern' : 'Check-in sofort speichern'}</button>`;
}

function submitMorningCheckin() {
  const payload = JSON.parse(JSON.stringify(initMorningDraft()));
  const reqDate = SELECTED_DATE;

  // 0-ms optimistisches UI-Update (sofortiges App-Feeling)
  if (STATE && STATE.analytics) {
    const a = STATE.analytics;
    a.needsCheckinGate = false;
    a.needsIllnessCheckinGate = false;
    a.hasDailyCheckinDone = true;
    a.usedDefaultCheckinFallback = false;
    a.tagesformToday = {
      Datum: reqDate,
      Energie_1_5: payload.krank ? '' : payload.energie,
      Stimmung_1_5: payload.krank ? '' : payload.stimmung,
      Notiz: payload.notiz || '',
      isIllnessOnly: !!payload.krank,
      details: { ...payload, illness_only: !!payload.krank }
    };
    if (payload.krank) {
      STATE.hasActiveIllness = true;
      const symp = [...(payload.krank_bilder || []), payload.krank_text || ''].filter(Boolean).join(', ') || 'Krankheit';
      a.activeIssues = [{
        ID: 'TMP_' + Date.now(), Typ: 'Krankheit', Start_Datum: payload.symptom_beginn || reqDate,
        Status: 'Aktiv', Symptome_Region: symp, Schweregrad_1_10: payload.krank_staerke || 5, Notiz: payload.krank_notiz || ''
      }];
      a.ampel = 'ROT';
      a.verdictTitle = 'Trainingsstopp – Auskurieren';
    }
    MC_EDIT_OPEN = false;
    MC_PANEL_OPEN = false;
    MC_DRAFT = null;
    ILL_DRAFT = null;
    if (typeof storeDayInCaches === 'function') storeDayInCaches(STATE, false);
    renderCockpitTab();
  }

  setBgSyncIndicator(true, 'Speichert...');
  showToast('Check-in gespeichert ✓ · KI berechnet Ampel im Hintergrund...', 2600);

  // Stufe 1: Blitz-Speichern ins Sheet (~0,5 s, kein Abbruch)
  google.script.run
    .withSuccessHandler(res => {
      if (res && res.dashboard) applyBgDashboardUpdate(res.dashboard);
      setBgSyncIndicator(true, 'KI-Coach...');
      // Stufe 2: Ampel, Pre-Workout & ggf. Return-to-Play still im Hintergrund
      google.script.run
        .withSuccessHandler(aiRes => {
          setBgSyncIndicator(false);
          if (aiRes && aiRes.dashboard) {
            applyBgDashboardUpdate(aiRes.dashboard, res.illnessSaved ? 'Return-to-Play & Ampel bereit ✓' : 'Ampel & Pre-Workout bereit ✓');
          }
        })
        .withFailureHandler(() => setBgSyncIndicator(false))
        .runPostCheckinAiAsync(reqDate, !!(res && res.illnessSaved), res ? res.issueId : '');
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Fehler beim Speichern: ' + e.message, 6000);
    })
    .saveMorningCheckinFast(payload, reqDate);
}

function renderTagesformHeaderPill() {
  const a = STATE.analytics;
  const tf = a.tagesformToday;
  const pill = document.getElementById('tagesformHeaderPill');
  if (!pill) return;

  if (STATE.hasActiveIllness) {
    pill.style.display = 'inline-flex';
    pill.className = 'badge b-red';
    pill.innerHTML = `${uiIcon('sick', 'ui-ico-xs')} Stopp`;
    return;
  }
  if ((a.activeIssues || []).length > 0) {
    pill.style.display = 'inline-flex';
    pill.className = 'badge b-amber';
    pill.innerHTML = `${uiIcon('bandage', 'ui-ico-xs')} Genesend`;
    return;
  }
  if (tf && !tf.isIllnessOnly) {
    const d = tf.details || {};
    pill.style.display = 'inline-flex';
    pill.className = 'badge ' + ((Number(d.energie || tf.Energie_1_5) <= 2 || d.kopfschmerzen) ? 'b-amber' : 'b-green');
    pill.innerHTML = `${uiIcon('zap', 'ui-ico-xs')} E ${d.energie || tf.Energie_1_5}/5 · F ${d.muedigkeit || tf.Energie_1_5}/5 · B ${d.koerper || 3}/5`;
  } else {
    pill.style.display = 'none';
  }
}

/* ==================== MULTI-SPORT BADGE-KALENDER ==================== */
function renderPainHistory14d() {}

function renderCalSportBadge(cat) {
  if (cat === 'Laufen')        return `<span class="cal-ico-badge cb-run" title="Laufen">${uiIcon('run')}</span>`;
  if (cat === 'Radfahren')     return `<span class="cal-ico-badge cb-bike" title="Radfahren">${uiIcon('bike')}</span>`;
  if (cat === 'Schwimmen')     return `<span class="cal-ico-badge cb-swim" title="Schwimmen">${uiIcon('swim')}</span>`;
  if (cat === 'Krafttraining') return `<span class="cal-ico-badge cb-strength" title="Krafttraining">${uiIcon('strength')}</span>`;
  if (cat === 'Skifahren')     return `<span class="cal-ico-badge cb-ski" title="Skifahren">${EXTRA_SPORT_SVGS.ski}</span>`;
  if (cat === 'Padel')         return `<span class="cal-ico-badge cb-padel" title="Padel">${EXTRA_SPORT_SVGS.padel}</span>`;
  if (cat === 'Tennis')        return `<span class="cal-ico-badge cb-tennis" title="Tennis">${EXTRA_SPORT_SVGS.tennis}</span>`;
  if (cat === 'Triathlon')     return `<span class="cal-ico-badge cb-tri" title="Triathlon">${EXTRA_SPORT_SVGS.tri}</span>`;
  if (cat === 'Yoga')          return `<span class="cal-ico-badge cb-yoga" title="Yoga / Mobility">${EXTRA_SPORT_SVGS.yoga}</span>`;
  return `<span class="cal-ico-badge cb-sport" title="${escHtml(cat || 'Sport')}">${EXTRA_SPORT_SVGS.sport}</span>`;
}

function renderMonthCalendar() {
  const cal = STATE.analytics.calendar;
  if (!cal) return;
  document.getElementById('calTitle').innerHTML = `Kalender · ${cal.title} <span class="info-icon" data-info="calendar">i</span>`;
  const heads = ['Mo','Di','Mi','Do','Fr','Sa','So'].map(d => `<div class="cal-head">${d}</div>`).join('');
  const empties = Array(cal.startOffset).fill('<div class="cal-cell cal-empty"></div>').join('');
  const cells = cal.days.map(d => {
    const hasActivity = (d.sports && d.sports.length > 0);
    const cls = [
      'cal-cell',
      hasActivity ? 'cal-active' : '',
      d.isToday ? 'cal-today' : '',
      d.isSelected ? 'cal-selected' : '',
      d.isSick ? 'cal-sick' : '',
      d.isFuture ? 'cal-future' : ''
    ].filter(Boolean).join(' ');

    const iconParts = [];
    if (d.isSick) iconParts.push(`<span class="cal-ico-badge cb-sick" title="Krank">${uiIcon('sick')}</span>`);
    if (d.isInjured) iconParts.push(`<span class="cal-ico-badge cb-injured" title="Verletzung">${uiIcon('bandage')}</span>`);
    (d.sports || []).forEach(sp => iconParts.push(renderCalSportBadge(sp)));

    const plannedDot = (d.hasPlan && d.isFuture)
      ? '<span style="width:7px;height:7px;border-radius:50%;border:1.5px solid var(--accent);display:inline-block;opacity:0.85;" title="Training geplant"></span>'
      : '';
    const icons = iconParts.length ? iconParts.join('') : plannedDot;
    const clickAttr = d.isFuture ? '' : `onclick="jumpToDate('${d.datum}')"`;
    const titleParts = [fmtDateDM(d.datum)];
    if (d.isSick) titleParts.push('Krank');
    if (d.isInjured) titleParts.push('Verletzung');
    const tipLabels = (d.sportLabels && d.sportLabels.length) ? d.sportLabels : (d.sports || []);
    if (tipLabels.length) titleParts.push(tipLabels.join(', '));
    return `<div class="${cls}" ${clickAttr} title="${escHtml(titleParts.join(' · '))}"><span class="cal-num">${d.dayNum}</span><div class="cal-icons">${icons}</div></div>`;
  }).join('');
  document.getElementById('monthCalendarBox').innerHTML = `<div class="cal-grid">${heads}${empties}${cells}</div>`;
}

/* ==================== 0-MS POST-WORKOUT FEEDBACK & KOMPAKTE ANALYSE-DRAWER ==================== */
function initFeedbackDraft(actId, existingFb) {
  if (FB_DRAFT[actId]) return FB_DRAFT[actId];
  const fb = existingFb || {};
  const pts = Array.isArray(fb.schmerz_punkte) ? [...fb.schmerz_punkte] : (fb.region && fb.region !== 'Schmerzfrei' ? [fb.region] : []);
  const txt = String(fb.schmerz_text || '').trim();
  const isFree = fb.schmerzfrei !== undefined ? !!fb.schmerzfrei : (pts.length === 0 && !txt && Number(fb.schmerz || 0) === 0);
  FB_DRAFT[actId] = {
    rpe: Number(fb.rpe_1_10 || 5),
    gefuehl: fb.gefuehl_5 || (FEEL_LEVELS.includes(fb.gefuehl) ? fb.gefuehl : 'Normal'),
    schmerzfrei: isFree, schmerz_punkte: isFree ? [] : pts,
    schmerz: isFree ? 0 : (Number(fb.schmerz || 0) || 3),
    schmerz_text: isFree ? '' : txt, notiz: String(fb.notiz || '')
  };
  return FB_DRAFT[actId];
}

function buildFeedbackFormHtml(actId, isMandatory) {
  const d = FB_DRAFT[actId] || initFeedbackDraft(actId, null);
  const hasPain = !d.schmerzfrei || d.schmerz_punkte.length > 0 || d.schmerz_text.trim().length > 0;
  const rpeBtns = [1,2,3,4,5,6,7,8,9,10].map(n => `<button type="button" class="rpe-btn ${d.rpe === n ? 'active ' + (n <= 4 ? 'rpe-easy' : (n <= 7 ? 'rpe-mod' : 'rpe-hard')) : ''}" onclick="setFbRpe('${actId}', ${n})">${n}</button>`).join('');
  const feelBtns = FEEL_LEVELS.map(lv => `<button type="button" class="feel-btn ${d.gefuehl === lv ? 'active' : ''}" onclick="setFbFeel('${actId}', '${lv}')">${lv}</button>`).join('');
  const painChips = [
    `<button type="button" class="pain-chip pain-free ${!hasPain ? 'active' : ''}" onclick="setFbPainFree('${actId}')">${uiIcon('check', 'ui-ico-xs')} Schmerzfrei</button>`,
    ...PAIN_SHORTCUTS.map(p => `<button type="button" class="pain-chip ${d.schmerz_punkte.includes(p) ? 'active' : ''}" onclick="toggleFbPainChip('${actId}', '${p}')">${p}</button>`)
  ].join('');
  const painSevBtns = [1,2,3,4,5,6,7,8,9,10].map(n => `<button type="button" class="rpe-btn ${d.schmerz === n ? 'active rpe-hard' : ''}" onclick="setFbPainSev('${actId}', ${n})">${n}</button>`).join('');

  return `<div class="fb-gate-box ${isMandatory ? '' : 'optional-edit'}" id="fbFormInner_${actId}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
      <strong class="ico-inline" style="font-size:12.5px;color:var(--text);">${isMandatory ? uiIcon('clipboard', 'ui-ico-xs') + ' Kurzes Feedback vor der KI-Analyse' : uiIcon('edit', 'ui-ico-xs') + ' Feedback anpassen'}</strong>
    </div>
    <span class="fb-section-label">1. Anstrengung (1 = leicht · 10 = maximal)</span>
    <div class="rpe-grid">${rpeBtns}</div>
    <span class="fb-section-label">2. Gefühl</span>
    <div class="feel-row">${feelBtns}</div>
    <span class="fb-section-label">3. Schmerzen / Zwicken</span>
    <div class="pain-chips">${painChips}</div>
    <div style="margin-top:7px;"><input type="text" id="fbPainTxt_${actId}" value="${escHtml(d.schmerz_text)}" placeholder="Stelle / Beschreibung (optional)" oninput="onFbPainTextInput('${actId}', this.value)" style="margin-bottom:6px;"></div>
    ${hasPain ? `<span class="fb-section-label" style="color:var(--red);">Schmerzstärke (1–10)</span><div class="rpe-grid" style="margin-bottom:7px;">${painSevBtns}</div>` : ''}
    <input type="text" id="fbNote_${actId}" value="${escHtml(d.notiz)}" placeholder="Kurze Notiz (optional)" oninput="FB_DRAFT['${actId}'].notiz = this.value">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <button type="button" class="btn" onclick="submitWorkoutFeedback('${actId}', true)">${uiIcon('check', 'ui-ico-xs')} Sofort speichern & KI starten</button>
      ${!isMandatory ? `<button type="button" class="btn btn-ghost btn-sm" onclick="submitWorkoutFeedback('${actId}', false)">Nur speichern</button>` : ''}
    </div>
  </div>`;
}

function rerenderFbForm(actId) {
  const c = document.getElementById('fbSlot_' + actId);
  if (c) c.innerHTML = buildFeedbackFormHtml(actId, c.dataset.mandatory === '1');
}
function setFbRpe(actId, val) { FB_DRAFT[actId].rpe = val; rerenderFbForm(actId); }
function setFbFeel(actId, val) { FB_DRAFT[actId].gefuehl = val; rerenderFbForm(actId); }
function setFbPainFree(actId) { const d = FB_DRAFT[actId]; d.schmerzfrei = true; d.schmerz_punkte = []; d.schmerz = 0; d.schmerz_text = ''; rerenderFbForm(actId); }
function toggleFbPainChip(actId, label) {
  const d = FB_DRAFT[actId], idx = d.schmerz_punkte.indexOf(label);
  if (idx >= 0) d.schmerz_punkte.splice(idx, 1); else d.schmerz_punkte.push(label);
  const hasAny = d.schmerz_punkte.length > 0 || d.schmerz_text.trim().length > 0;
  d.schmerzfrei = !hasAny; d.schmerz = hasAny ? (d.schmerz || 3) : 0; rerenderFbForm(actId);
}
function setFbPainSev(actId, val) { FB_DRAFT[actId].schmerz = val; rerenderFbForm(actId); }
function onFbPainTextInput(actId, val) {
  const d = FB_DRAFT[actId], wasPain = !d.schmerzfrei;
  d.schmerz_text = val;
  const nowPain = d.schmerz_punkte.length > 0 || val.trim().length > 0;
  d.schmerzfrei = !nowPain;
  if (nowPain && !d.schmerz) d.schmerz = 3;
  if (!nowPain) d.schmerz = 0;
  if (wasPain !== nowPain) {
    rerenderFbForm(actId);
    const inp = document.getElementById('fbPainTxt_' + actId);
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
}

function submitWorkoutFeedback(actId, runAnalysis) {
  const d = FB_DRAFT[actId]; if (!d) return;
  const reqDate = SELECTED_DATE;
  const painText = (document.getElementById('fbPainTxt_' + actId)?.value || d.schmerz_text || '').trim();
  const noteText = (document.getElementById('fbNote_' + actId)?.value || d.notiz || '').trim();
  const hasPain = !d.schmerzfrei || d.schmerz_punkte.length > 0 || painText.length > 0;
  const payload = {
    rpe_1_10: d.rpe, gefuehl_5: d.gefuehl, gefuehl: d.gefuehl, schmerzfrei: !hasPain,
    schmerz_punkte: hasPain ? d.schmerz_punkte : [], schmerz_text: hasPain ? painText : '',
    region: hasPain ? [...d.schmerz_punkte, painText].filter(Boolean).join(', ') : 'Schmerzfrei',
    schmerz: hasPain ? (Number(d.schmerz) || 3) : 0, notiz: noteText
  };

  // 0-ms optimistisches UI-Update (Formular sofort schließen, Badge sofort anzeigen)
  delete FB_DRAFT[actId];
  if (STATE) {
    (STATE.dayWorkouts || []).forEach(w => {
      if (String(w.Activity_ID) === String(actId)) {
        w.feedback = payload;
        if (runAnalysis) w._analyzingBg = true;
      }
    });
    (STATE.garmin || []).forEach(w => {
      if (String(w.Activity_ID) === String(actId)) w.feedback = payload;
    });
    if (typeof storeDayInCaches === 'function') storeDayInCaches(STATE, false);
    renderDayWorkoutsOrPreCoaching();
  }

  setBgSyncIndicator(true, 'Speichert...');
  showToast(runAnalysis ? 'Feedback gespeichert ✓ · KI-Analyse läuft im Hintergrund...' : 'Feedback gespeichert ✓', 2600);

  // Stufe 1: Blitz-Speichern ins Sheet (~0,5 s)
  google.script.run
    .withSuccessHandler(fresh => {
      if (fresh) {
        if (runAnalysis) {
          (fresh.dayWorkouts || []).forEach(w => { if (String(w.Activity_ID) === String(actId)) w._analyzingBg = true; });
        }
        applyBgDashboardUpdate(fresh);
      }
      if (runAnalysis) {
        setBgSyncIndicator(true, 'KI-Analyse...');
        // Stufe 2: KI-Trainingsanalyse still im Hintergrund
        google.script.run
          .withSuccessHandler(analyzedDash => {
            setBgSyncIndicator(false);
            if (analyzedDash) applyBgDashboardUpdate(analyzedDash, 'Trainings-Detailanalyse fertig ✓');
          })
          .withFailureHandler(() => {
            setBgSyncIndicator(false);
            if (STATE) {
              (STATE.dayWorkouts || []).forEach(w => { delete w._analyzingBg; });
              renderDayWorkoutsOrPreCoaching();
            }
          })
          .reanalyzeWorkout(actId, reqDate);
      } else {
        setBgSyncIndicator(false);
      }
    })
    .withFailureHandler(e => {
      setBgSyncIndicator(false);
      showToast('Speicherfehler: ' + e.message, 6000);
    })
    .saveWorkoutFeedbackFast(actId, payload, reqDate);
}

function toggleWorkoutDrawer(actId) {
  WO_DRAWER_OPEN[actId] = !WO_DRAWER_OPEN[actId];
  if (!WO_DRAWER_TAB[actId]) WO_DRAWER_TAB[actId] = 'good';
  renderDayWorkoutsOrPreCoaching();
}

function switchWorkoutDrawerTab(actId, tabKey) {
  WO_DRAWER_TAB[actId] = tabKey;
  WO_DRAWER_OPEN[actId] = true;
  renderDayWorkoutsOrPreCoaching();
}

function togglePreDrawer(idx) {
  PRE_DRAWER_OPEN[idx] = !PRE_DRAWER_OPEN[idx];
  renderDayWorkoutsOrPreCoaching();
}

function renderDayWorkoutsOrPreCoaching() {
  const selLabel = fmtDateDM(STATE.selectedDate);
  const cardEl = document.getElementById('featuredWorkoutsCard');
  const box = document.getElementById('featuredWorkoutsBox');
  const heading = document.getElementById('featuredWorkoutHeading');
  const workouts = STATE.dayWorkouts || [];
  const plans = STATE.analytics.todayPlans || [];
  const preList = STATE.preWorkoutCoachings || [];
  const isPdf = !!window.PDF_EXPORT_MODE;

  if (workouts.length === 0 && (STATE.hasActiveIllness || STATE.analytics.needsIllnessCheckinGate)) {
    if (cardEl) cardEl.style.display = 'none';
    return;
  }
  if (cardEl) cardEl.style.display = 'block';

  if (workouts.length > 0) {
    heading.textContent = workouts.length > 1
      ? `Trainings am ${selLabel} (${workouts.length})`
      : `Training am ${selLabel}`;

    box.innerHTML = workouts.map((w, idx) => {
      const an = w.analysis, dy = w.details || {}, fb = w.feedback;
      initFeedbackDraft(w.Activity_ID, fb);
      const needsFeedbackFirst = !fb && !an;
      const sportLabel = translateSport(w.Sportart);
      const isGameSport = sportLabel === 'Padel' || sportLabel === 'Tennis';
      const isStrength = sportLabel === 'Krafttraining' || sportLabel === 'Yoga / Dehnen';
      const isSwim = sportLabel === 'Schwimmen';

      const chips = [];
      if (!isGameSport && !isStrength && dy.cadence_spm) chips.push(`Kadenz <strong>${fmtDE(dy.cadence_spm, 0)} ${sportLabel.includes('Rad') ? 'rpm' : 'spm'}</strong>`);
      if (dy.gct_ms) chips.push(`GCT <strong>${fmtDE(dy.gct_ms, 0)} ms</strong>`);
      if (dy.avg_power_w) chips.push(`<strong>${fmtDE(dy.avg_power_w, 0)} W</strong>`);
      if (dy.training_load) chips.push(`Last <strong>${fmtDE(dy.training_load, 0)}</strong>`);

      const metaParts = [];
      if (isSwim) {
        const meters = Math.round(Number(w.Distanz_km || 0) * 1000);
        const durMin = Number(w.Dauer_Min || 0);
        if (meters > 0) metaParts.push(`<strong>${meters} m</strong>`);
        if (durMin > 0) metaParts.push(`${fmtDE(durMin, 1)} Min`);
        if (meters >= 100 && durMin > 0 && typeof fmtSwimPaceTick === 'function') {
          metaParts.push(`${fmtSwimPaceTick(durMin / (meters / 100))} /100m`);
        }
        if (Number(w.Avg_HF) > 0) metaParts.push(`Ø ${Math.round(Number(w.Avg_HF))} bpm`);
      } else {
        if (!isGameSport && !isStrength && Number(w.Distanz_km) > 0) metaParts.push(`<strong>${fmtDE(w.Distanz_km, 2)} km</strong>`);
        metaParts.push(`${fmtDE(w.Dauer_Min, 1)} Min`);
        if (!isGameSport && !isStrength && w.Avg_Pace_Speed && w.Avg_Pace_Speed !== '--') metaParts.push(String(w.Avg_Pace_Speed).replace('.', ','));
        if (Number(w.Avg_HF) > 0) metaParts.push(`Ø ${Math.round(Number(w.Avg_HF))} bpm${Number(w.Max_HF) > 0 ? ` (Max ${Math.round(Number(w.Max_HF))})` : ''}`);
        if (!isGameSport && !isStrength && Number(w.Hoehenmeter_m) > 0) metaParts.push(`${Math.round(Number(w.Hoehenmeter_m))} HM`);
      }

      let fbBadgeHtml = '';
      if (fb) {
        const isFree = fb.schmerzfrei === true || (!fb.schmerz && (!fb.schmerz_punkte || !fb.schmerz_punkte.length) && !fb.schmerz_text);
        const painLabel = fb.region || [...(fb.schmerz_punkte || []), fb.schmerz_text || ''].filter(Boolean).join(', ');
        fbBadgeHtml = [
          fb.rpe_1_10 ? `<span class="badge b-beige">RPE ${fb.rpe_1_10}/10</span>` : '',
          (fb.gefuehl_5 || fb.gefuehl) ? `<span class="badge b-beige">${fb.gefuehl_5 || fb.gefuehl}</span>` : '',
          isFree
            ? `<span class="badge b-green">${uiIcon('check', 'ui-ico-xs')} Schmerzfrei</span>`
            : `<span class="badge b-red">${uiIcon('warn', 'ui-ico-xs')} ${escHtml(painLabel)} (${fb.schmerz || 3}/10)</span>`
        ].filter(Boolean).join('');
      } else if (needsFeedbackFirst) {
        fbBadgeHtml = `<span class="badge b-amber">Feedback offen</span>`;
      }

      const goodArr = (an && Array.isArray(an.gut)) ? an.gut : [];
      const impArr = (an && Array.isArray(an.verbessern)) ? an.verbessern : [];
      const isDrawerOpen = isPdf || !!WO_DRAWER_OPEN[w.Activity_ID];
      const activeTab = WO_DRAWER_TAB[w.Activity_ID] || 'good';

      let analysisSectionHtml = '';
      if (!needsFeedbackFirst) {
        if (w._analyzingBg) {
          analysisSectionHtml = `<div class="wo-drawer-bar"><span class="badge b-amber">${uiIcon('sync', 'ui-ico-xs')} KI-Detailanalyse läuft im Hintergrund...</span></div>`;
        } else if (goodArr.length || impArr.length) {
          if (isPdf) {
            analysisSectionHtml = `<div class="analysis-cols">
              <div class="analysis-box good"><h5 style="color:var(--green);">✓ Was gut lief</h5><ul>${goodArr.map(g => `<li>${g}</li>`).join('')}</ul></div>
              <div class="analysis-box improve"><h5 style="color:var(--amber);">→ Verbessern</h5><ul>${impArr.map(g => `<li>${g}</li>`).join('')}</ul></div>
            </div>`;
          } else {
            const tabBodyHtml = activeTab === 'good'
              ? `<div class="analysis-box good"><h5 style="color:var(--green);">✓ Was gut lief</h5><ul>${goodArr.map(g => `<li>${g}</li>`).join('')}</ul></div>`
              : `<div class="analysis-box improve"><h5 style="color:var(--amber);">→ Beim nächsten Mal beachten</h5><ul>${impArr.map(g => `<li>${g}</li>`).join('')}</ul></div>`;

            analysisSectionHtml = `
              <div class="wo-drawer-bar">
                <button type="button" class="detail-toggle-link" onclick="toggleWorkoutDrawer('${w.Activity_ID}')">
                  ${isDrawerOpen ? 'Detailanalyse einklappen ▲' : `Detailanalyse anzeigen (${goodArr.length} Gut · ${impArr.length} Tipps) ▾`}
                </button>
                ${isDrawerOpen ? `<div class="seg-switch">
                  <button type="button" class="seg-btn ${activeTab === 'good' ? 'active' : ''}" onclick="switchWorkoutDrawerTab('${w.Activity_ID}','good')">Gut (${goodArr.length})</button>
                  <button type="button" class="seg-btn ${activeTab === 'improve' ? 'active' : ''}" onclick="switchWorkoutDrawerTab('${w.Activity_ID}','improve')">Tipps (${impArr.length})</button>
                </div>` : ''}
              </div>
              ${isDrawerOpen ? `<div class="wo-analysis-scroll">${tabBodyHtml}</div>` : ''}`;
          }
        }
      }

      return `<div class="workout-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:6px;">
          <div style="flex:1 1 200px;min-width:0;">
            <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-bottom:3px;">
              ${workouts.length > 1 ? `<span class="badge b-dark">Einheit ${idx + 1}</span>` : ''}
              <span class="badge b-dark">${sportLabel}</span>
              ${fbBadgeHtml}
            </div>
            <div style="font-size:14.5px;font-weight:700;line-height:1.28;color:var(--text);">${escHtml(w.Titel)}</div>
          </div>
          ${!needsFeedbackFirst ? `<div style="display:flex;gap:5px;flex-wrap:wrap;flex-shrink:0;"><button class="btn btn-ghost btn-sm" onclick="toggleBox('fbSlot_${w.Activity_ID}')">${uiIcon('edit', 'ui-ico-xs')}</button><button class="btn btn-ghost btn-sm" onclick="triggerReanalyze('${w.Activity_ID}')" title="KI neu analysieren">${uiIcon('sync', 'ui-ico-xs')} KI</button></div>` : ''}
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:5px;">${metaParts.join(' · ')}</div>
        ${chips.length ? `<div class="dyn-strip">${chips.map(c => `<span class="dyn-chip">${c}</span>`).join('')}</div>` : ''}
        ${an && an.kurzfazit ? `<div style="font-size:12.5px;color:var(--text-soft);font-weight:600;margin-top:8px;line-height:1.48;">${an.kurzfazit}</div>` : ''}
        <div id="fbSlot_${w.Activity_ID}" data-mandatory="${needsFeedbackFirst ? '1' : '0'}" style="${needsFeedbackFirst ? 'display:block;' : 'display:none;'}">${buildFeedbackFormHtml(w.Activity_ID, needsFeedbackFirst)}</div>
        ${analysisSectionHtml}
      </div>`;
    }).join('');
    return;
  }

  if (plans.length > 0) {
    heading.textContent = `Pre-Workout (${STATE.isToday ? 'heute' : selLabel})`;
    if (!STATE.analytics.hasDailyCheckinDone) {
      box.innerHTML = `<div class="workout-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="flex:1 1 200px;min-width:0;"><strong style="font-size:13px;">Check-in oben ausfüllen für Pre-Workout-Tipps</strong><div style="font-size:11.5px;color:var(--muted);margin-top:2px;">Geplant: ${escHtml(plans[0].Titel)}</div></div>
        <button class="btn btn-sm" onclick="document.getElementById('morningCheckinCard').scrollIntoView({behavior:'smooth',block:'center'})">Check-in ↑</button>
      </div>`;
      return;
    }

    if (preList.length > 0) {
      box.innerHTML = preList.map((c, pIdx) => {
        const tipps = c.fokus_tipps || [];
        const isOpen = isPdf || !!PRE_DRAWER_OPEN[pIdx];
        return `<div class="workout-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:6px;">
            <div style="flex:1 1 200px;min-width:0;">
              <div style="margin-bottom:3px;"><span class="badge b-dark">Geplant · ${c.sportart}</span></div>
              <div style="font-size:14.5px;font-weight:700;line-height:1.28;color:var(--text);">${c.plan_titel}</div>
            </div>
            <button class="btn btn-ghost btn-sm" style="flex-shrink:0;" onclick="triggerRefreshPreWorkout()">${uiIcon('sync', 'ui-ico-xs')}</button>
          </div>
          ${c.zielwerte_chips && c.zielwerte_chips.length ? `<div class="dyn-strip">${c.zielwerte_chips.map(ch => `<span class="dyn-chip">${ch}</span>`).join('')}</div>` : ''}
          ${c.kurzfazit ? `<div style="font-size:12.5px;color:var(--text-soft);font-weight:600;margin-top:8px;line-height:1.48;">${c.kurzfazit}</div>` : ''}
          ${tipps.length ? `
            <div class="wo-drawer-bar">
              <button type="button" class="detail-toggle-link" onclick="togglePreDrawer(${pIdx})">
                ${isOpen ? 'Fokus-Tipps einklappen ▲' : `Fokus-Tipps anzeigen (${tipps.length}) ▾`}
              </button>
              <span style="font-size:10.5px;color:var(--muted);">Ref: ${truncateTxt(c.referenz_training, 30)}</span>
            </div>
            ${isOpen ? `<div class="wo-analysis-scroll"><div class="analysis-box prep"><h5>→ Worauf du achten solltest</h5><ul>${tipps.map(t => `<li>${t}</li>`).join('')}</ul></div></div>` : ''}
          ` : ''}
        </div>`;
      }).join('');
    } else {
      box.innerHTML = `<div class="workout-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div style="flex:1 1 200px;min-width:0;"><strong style="font-size:13px;">Pre-Workout-Coaching wird erstellt...</strong></div>
        <button class="btn btn-ghost btn-sm" onclick="triggerRefreshPreWorkout()">Jetzt laden</button>
      </div>`;
    }
    return;
  }

  heading.textContent = `Training am ${selLabel}`;
  const skippedToday = STATE.analytics.todaySkippedPlans || [];
  box.innerHTML = skippedToday.length
    ? '<div style="font-size:12.5px;color:var(--muted);">Geplantes Training heute bewusst angepasst – Fokus auf Erholung.</div>'
    : '<div style="font-size:12.5px;color:var(--muted);">Ruhetag – ideal für Mobility & Schlaf.</div>';
}

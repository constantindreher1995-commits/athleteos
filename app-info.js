  /* ==================== ATHLETEOS v9.8.1 - SVG-ICON-SYSTEM & LIVE-INFO-LEXIKON ==================== */

  const UI_ICONS = {
    // Navigation, Theme & Header
    home:        '<path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    utensils:    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
    activity:    '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    heart:       '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    flag:        '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    sparkle:     '<path d="M12 3l2.2 6.2L20 11l-5.8 1.8L12 19l-2.2-6.2L4 11l5.8-1.8z"/>',
    sun:         '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon:        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sync:        '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    settings:    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    search:      '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',

    // Sportarten & Gesundheit
    run:         '<circle cx="15" cy="4.5" r="2"/><path d="M13 8.5l-3.5 2 2.5 3.5-2 5.5M9.5 10.5L6 13M13 8.5l3.5 1.5 2.5-1M14 14l4 3 1.5 2.5"/>',
    bike:        '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h3"/>',
    swim:        '<path d="M2 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M2 13.5c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><circle cx="15.5" cy="6.5" r="1.8"/><path d="M6 12l4.5-3.5 3 2"/>',
    strength:    '<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
    padel:       '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L20 20"/><circle cx="10" cy="10" r="1"/>',
    sick:        '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
    bandage:     '<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)"/><line x1="10" y1="10" x2="10.01" y2="10"/><line x1="14" y1="14" x2="14.01" y2="14"/>',
    ecg:         '<polyline points="2 12 6 12 9 4 15 20 18 12 22 12"/>',
    zap:         '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',

    // Status, Ernährung & Metriken
    check:       '<polyline points="20 6 9 17 4 12"/>',
    warn:        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info:        '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    clock:       '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    calendar:    '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    clipboard:   '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
    target:      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    dna:         '<path d="M8 3c0 4 8 4 8 8s-8 4-8 8M16 3c0 4-8 4-8 8s8 4 8 8"/><line x1="9" y1="6.5" x2="15" y2="6.5"/><line x1="9" y1="17.5" x2="15" y2="17.5"/>',
    scale:       '<path d="M12 3v18M4 7h16M6 7l-3 7h6l-3-7zm12 0l-3 7h6l-3-7z"/>',
    droplet:     '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    pill:        '<path d="M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/>',
    leaf:        '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    shield:      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',

    // Wetter
    cloudSun:    '<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M17.66 4.93l-1.41 1.41M15.9 10.1A4 4 0 0 0 8.5 9"/><path d="M17.5 19H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 12.5a3.25 3.25 0 0 1 .5 6.5z"/>',
    cloudRain:   '<path d="M17.5 16H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 9.5a3.25 3.25 0 0 1 .5 6.5z"/><line x1="8" y1="19" x2="7" y2="22"/><line x1="13" y1="19" x2="12" y2="22"/><line x1="18" y1="19" x2="17" y2="22"/>',
    cloudSnow:   '<path d="M17.5 16H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 9.5a3.25 3.25 0 0 1 .5 6.5z"/><line x1="8" y1="20" x2="8.01" y2="20"/><line x1="12" y1="20" x2="12.01" y2="20"/><line x1="16" y1="20" x2="16.01" y2="20"/>',

    // Aktionen
    swap:        '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    skip:        '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
    undo:        '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
    edit:        '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash:       '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    pdf:         '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    external:    '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'
  };

  function uiIcon(name, extraClass) {
    const inner = UI_ICONS[name] || UI_ICONS.info;
    const cls = extraClass ? `ui-ico ${extraClass}` : 'ui-ico';
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
  }

  function sportSvgIcon(cat, extraClass) {
    const c = String(cat || '');
    const cls = extraClass ? `${extraClass}` : '';
    if (c === 'Laufen')        return uiIcon('run', `ico-run ${cls}`.trim());
    if (c === 'Radfahren')     return uiIcon('bike', `ico-bike ${cls}`.trim());
    if (c === 'Schwimmen')     return uiIcon('swim', `ico-swim ${cls}`.trim());
    if (c === 'Krafttraining') return uiIcon('strength', `ico-strength ${cls}`.trim());
    if (c === 'Padel')         return uiIcon('padel', `ico-muted ${cls}`.trim());
    return uiIcon('activity', `ico-muted ${cls}`.trim());
  }

  function weatherSvgIcon(weatherObj) {
    if (!weatherObj) return uiIcon('calendar', 'ui-ico-xs');
    const rain = Number(weatherObj.regenMm || 0);
    const maxC = Number(weatherObj.maxC ?? 10);
    if (rain >= 1.5 && maxC <= 2) return uiIcon('cloudSnow', 'ui-ico-xs');
    if (rain >= 0.8) return uiIcon('cloudRain', 'ui-ico-xs');
    return uiIcon('cloudSun', 'ui-ico-xs');
  }

  /* ==================== WISSENS- & LIVE-INFO-LEXIKON ==================== */
  let INFO_BOUND = false;
  let ACTIVE_INFO_TARGET = null;

  function _infoFmt(v, dec) {
    if (typeof fmtDE === 'function') return fmtDE(v, dec);
    if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '--';
    const d = dec !== undefined ? dec : 1;
    const f = Math.pow(10, d);
    return String(Math.round(Number(v) * f) / f).replace('.', ',');
  }

  function _findSportMetric(sportKey, needle) {
    const list = STATE?.analytics?.sportStats?.[sportKey]?.metrics || [];
    return list.find(m => String(m.label || '').toLowerCase().includes(needle.toLowerCase())) || null;
  }

  const INFO_DICT = {
    /* ---------- ÜBERSICHT & STEUERUNG ---------- */
    ampel: {
      title: 'Hybrid-Tages-Ampel (Plan vs. Empfehlung)',
      what: 'Verknüpft deine objektiven Belastungs- & Oura-Daten mit deinem Morgen-Check-in (Tagesform, Schmerz, Krankheit) und steuert situativ genau deine heutige Einheit.',
      target: 'Grün = 1:1 durchziehen · Gelb = kontrolliert dosieren / Zone 2 · Rot = strikte Pause / Erholung.',
      tip: 'Bei aktiver Krankheit greift automatisch eine harte Schutz-Leitplanke (Rot + Auto-Skip + 0 kcal Defizit).',
      live: s => {
        const a = s?.analytics;
        return a ? `Aktuell: ${a.ampel} (${a.verdictTitle})` : '';
      }
    },
    morningCheckin: {
      title: 'Morgen-Check-in & Gesundheitsabfrage',
      what: 'Erfasst in 10 Sekunden subjektive Energie, Frische, Stimmung, Beinegefühl sowie etwaige Alltagsschmerzen oder Krankheitssymptome – noch vor Ampel und Pre-Workout-Briefing.',
      target: 'Täglich morgens ausfüllen; bei laufender Krankheit erscheint am Folgetag automatisch zuerst die kurze Gesundheitsabfrage.',
      tip: 'Über „Krank melden“ kannst du dich auch jederzeit tagsüber krank melden, ohne deine Morgenwerte zu verlieren.',
      live: s => {
        const tf = s?.analytics?.tagesformToday;
        if (!tf) return 'Heute noch offen – nach dem Speichern werden Ampel & Pre-Workout berechnet.';
        const d = tf.details || {};
        return `Heute erfasst: Energie ${d.energie || tf.Energie_1_5}/5 · Frische ${d.muedigkeit || tf.Energie_1_5}/5 · Beine ${d.koerper || 3}/5.`;
      }
    },
    optimalWindow: {
      title: 'Optimales Trainings-Zeitfenster',
      what: 'Berechnet anhand deiner geplanten Sportart, Tagesform, Oura-Erholung und des lokalen Wetters das physiologisch günstigste Zeitfenster.',
      target: 'Qualität/Kraft eher später Nachmittag (höchste Muskel- & Sehnentemperatur); Long-Runs & Schwimmen vormittags/mittags; bei Hitze früh morgens.',
      tip: 'Spätestens 3 Stunden vor dem Schlafen beenden, damit Ruhepuls und Tiefschlaf nachts nicht leiden.',
      live: s => s?.analytics?.optimalWindow ? `Heute empfohlen: ${s.analytics.optimalWindow.windowLabel} (${s.analytics.optimalWindow.sportLabel})` : ''
    },
    dailyWorkout: {
      title: 'Tages-Training, Feedback-Gate & Detailanalyse',
      what: 'Zeigt vor dem Training dein maßgeschneidertes Pre-Workout-Coaching und nach dem Garmin-Sync deine Detailanalyse (Splits, HF-Drift, Dynamik).',
      target: 'Nach jeder abgeschlossenen Einheit zuerst kurz RPE (1–10), Gefühl und Schmerzstatus angeben – danach erstellt die KI die präzise Auswertung.',
      tip: 'Dein subjektives Schmerz-Feedback fließt automatisch in den 14-Tage-Trend und die morgige Rückfrage ein.',
      live: s => {
        const n = (s?.dayWorkouts || []).length;
        return n > 0 ? `${n} abgeschlossene ${n === 1 ? 'Einheit' : 'Einheiten'} am gewählten Tag.` : 'Noch keine abgeschlossene Einheit am gewählten Tag.';
      }
    },
    painTrend: {
      title: '14-Tage-Schmerz- & Einlagen-Trend',
      what: 'Vergleicht jeden Tag links dein morgendliches Schmerzempfinden im Alltag mit rechts deinem Post-Workout-Schmerz beim Training.',
      target: 'Dauerhaft Grün (0/10) oder schnell abklingendes leichtes Ziehen (≤ 2/10). Wiederkehrende gelbe/rote Punkte signalisieren Überlastung.',
      tip: 'Tippe auf einen beliebigen Tag in der Leiste, um direkt in den Rückblick dieses Tages zu springen.',
      live: s => {
        const list = s?.analytics?.painHistory14d || [];
        const painDays = list.filter(p => (p.morningPain || 0) > 0 || (p.workoutPain || 0) > 0).length;
        return `In den letzten 14 Tagen: ${painDays} ${painDays === 1 ? 'Tag' : 'Tage'} mit Schmerzsignal · Einlagen-Laufstand: ${_infoFmt(s?.analytics?.inlaysKmTotal, 1)} km.`;
      }
    },
    calendar: {
      title: 'Interaktiver Trainings- & Gesundheitskalender',
      what: 'Zeigt alle absolvierten Disziplinen (Laufen, Rad, Schwimmen, Kraft), geplante Einheiten sowie dokumentierte Krankheitstage im Monatsüberblick.',
      target: 'Konstanz (4–5 aktive Sporttage/Woche) mit sauber eingeplanten Ruhetagen statt Trainings-Blöcken ohne Pause.',
      tip: 'Klicke auf jeden vergangenen Tag, um alle Messwerte, Makros und Analysen exakt für dieses Datum anzusehen.',
      live: s => s?.analytics?.calendar ? `Aktive Ansicht: ${s.analytics.calendar.title} (gewählt: ${fmtDateDM(s.selectedDate)}).` : ''
    },

    /* ---------- ERNÄHRUNG & MIKROS ---------- */
    nutrition: {
      title: 'Dynamisches Tages-Kalorienziel (Tag A / B / C)',
      what: 'Berechnet sich automatisch aus deinem Grundbedarf, absolvierten oder geplanten Workouts, deinen Tagesschritten und deinem eingestellten Defizit-Regler.',
      target: 'Tag A (Ruhe/Kraft) · Tag B (Standard-Ausdauer) · Tag C (Long-Run ≥ 80 Min). Bei Krankheit/Genesung automatisch 0 kcal Defizit (Erhalt).',
      tip: 'Regelmäßige Mahlzeiten über den Tag halten Bilirubin (Morbus Meulengracht) und Regeneration stabil.',
      live: s => {
        const e = s?.analytics?.energyToday, m = s?.macrosToday;
        return (e && m) ? `Heute (Tag ${e.dayType}${e.isIllnessMaintenance ? ' · Erhalt' : ''}): ${Math.round(m.kcal)} / ${e.targetKcal} kcal · Eiweiß ${Math.round(m.protein)} / ${e.targetProtein} g.` : '';
      }
    },
    nutritionCoach: {
      title: 'KI-Ernährungs-Coach',
      what: 'Analysiert deine heutigen Mahlzeiten, offene Makros/Mikros, deinen morgigen Trainingsplan und deine persönlichen Ausschlüsse.',
      target: 'Ausreichend Protein (155–160 g), bedarfsgerechte Kohlenhydrate und schließende Mikronährstoff-Lücken.',
      tip: 'Nutze „Jetzt aktualisieren“ nach größeren Mahlzeiten, wenn unten der Hinweis auf geänderte Daten erscheint.',
      live: s => {
        const e = s?.analytics?.energyToday, m = s?.macrosToday;
        if (!e || !m) return '';
        const open = Math.round(e.targetKcal - m.kcal);
        return open >= 0 ? `Aktuell noch ${open} kcal und ${Math.max(0, Math.round(e.targetProtein - m.protein))} g Eiweiß offen.` : `Tagesziel um ${Math.abs(open)} kcal überschritten.`;
      }
    },
    energyBalance: {
      title: 'Auto-Energiebilanz & Wochen-Hochrechnung (Mo–So)',
      what: 'Kombiniert bereits gegessene Tage mit dem prognostizierten Bedarf der restlichen Woche (inkl. geplanter Trainings und etwaiger Plan-Verschiebungen).',
      target: 'Gesundes Abnehm-Defizit: −150 bis −500 kcal/Tag (~0,2–0,45 kg Fett/Woche) bei vollem Muskelerhalt.',
      tip: 'Der Realitäts-Check darunter vergleicht dein kumuliertes Defizit (ohne Krankheitstage) direkt mit der echten Waagen-Entwicklung.',
      live: s => {
        const w = s?.analytics?.weekNut;
        return w ? `${w.kwLabel} (Tag ${w.daysElapsed}/7): ${w.eatenKcal} / ${w.targetKcal} kcal gegessen · Wochen-Delta: ${w.projectedWeekDelta > 0 ? '+' : ''}${w.projectedWeekDelta} kcal.` : '';
      }
    },
    micros: {
      title: '13 Ausdauer-Mikronährstoffe',
      what: 'Summiert automatisch alle Mikros aus deinen Mahlzeiten, 1-Klick-Klassikern und aktiven Standard-Supplements. Magnesium & Kalium skalieren mit Tag A/B/C.',
      target: 'Grün ab 85 % Tagesdeckung · Gelb 45–84 % · Rot unter 45 %. Kreatin-Ziel liegt im Erhaltungsbereich bei 4 g.',
      tip: 'Tippe auf eine beliebige Mikro-Kachel, um exakt zu sehen, welche Mahlzeit oder welches Supplement wie viel beigetragen hat.',
      live: s => {
        const list = s?.analytics?.microsStatus || [];
        const ok = list.filter(m => m.status === 'green').length;
        return `Heute im grünen Zielbereich: ${ok} von ${list.length} Mikronährstoffen.`;
      }
    },
    routines: {
      title: 'Standard-Supplements (Auto-aktiv)',
      what: 'Deine täglichen Basis-Supplements (inkl. Algenöl +70 kcal / 8 g Fett und 1 Paranuss +33 kcal / 80 µg Selen) werden täglich automatisch aktiv gezählt.',
      target: 'Nur antippen, falls du ein Supplement ausnahmsweise ausgelassen hast – Makros und Mikros rechnen sich sofort um.',
      tip: 'Zink/Vitamin C (alle 2 Tage) wird sauber als echter Tagesschnitt (12,5 mg Zink / 62,5 mg Vit C) verbucht.',
      live: s => {
        const supps = (s?.routines || []).filter(r => r.Kategorie === 'Supplement');
        const active = supps.filter(r => r.doneToday).length;
        return `Heute aktiv: ${active} von ${supps.length} Standard-Supplements.`;
      }
    },
    gut: {
      title: 'Wettkampf-Verpflegung & Magen-Training',
      what: 'Dokumentiert, wie viel Gramm Kohlenhydrate pro Stunde (g/Std) dein Magen bei langen Läufen oder Koppeleinheiten verträgt.',
      target: 'Marathon & Ironman 70.3: schrittweise auf 60–90 g KH/Std bei Magen-Wertung 4–5/5 trainieren (koffeinfrei).',
      tip: 'Verträglichkeit rechtzeitig im Training mit genau den Gels/Drinks testen, die du im Wettkampf nutzt.',
      live: s => {
        const last = (s?.gutLogs || [])[0];
        return last ? `Letzter Test (${fmtDateDM(last.Datum)}): ${last.Carbs_Pro_Std_g} g/Std · Magen ${last.Magen_Skala_1_5}/5.` : 'Noch kein Verpflegungs-Test geloggt.';
      }
    },

    /* ---------- TRAINING GESAMTÜBERSICHT ---------- */
    acwr: {
      title: 'ACWR – Akute vs. Chronische Belastung',
      what: 'Verhältnis deiner Trainingslast der letzten 7 Tage (akut) zum 4-Wochen-Durchschnitt (chronisch). Misst, wie schnell du deinen Umfang steigerst.',
      target: 'Idealbereich (Sweetspot): 0,80–1,30 · Vorsicht ab 1,31 · Überlastungsrisiko ab 1,50.',
      tip: 'Nach einer Krankheitspause ist der ACWR rechnerisch kurzzeitig erhöht – in den ersten 10 Tagen nach Infekt über Z2-Puls & Gefühl steuern.',
      live: s => {
        const a = s?.analytics;
        return a ? `Aktuell: ${_infoFmt(a.acwr, 2)} (Akut 7T: ${a.acuteLoad} · Ø 28T: ${a.chronicWeekly}).` : '';
      }
    },
    monotony: {
      title: 'Trainings-Monotonie & Strain (7 Tage)',
      what: 'Misst nach Carl Foster, wie eintönig deine tägliche Trainingslast über die letzten 7 Tage war (Mittelwert geteilt durch Standardabweichung).',
      target: 'Optimal: ≤ 1,50 (guter Wechsel aus Reiz- und Ruhetagen) · Kritisch ab > 2,00 (erhöhtes Infekt- & Überlastungsrisiko).',
      tip: 'Harte Tage klar von lockeren Tagen und echten Ruhetagen trennen senkt die Monotonie sofort.',
      live: s => s?.analytics ? `Aktuell (7T): ${_infoFmt(s.analytics.monotony7d, 2)} · Weekly Strain: ${s.analytics.strain7d}.` : ''
    },
    weeklyHours: {
      title: 'Trainingsumfang (Stunden)',
      what: 'Summiert alle echten Sportminuten (ohne Alltags-Spaziergänge/Stretching) rollierend über die letzten 7 Tage sowie je Kalenderwoche.',
      target: 'Für Marathon & 70.3-Aufbau kontinuierlich auf 5–8 Std/Woche steigern (max. +10–12 % pro Woche).',
      tip: 'Konstante Wochen schlagen einzelne Spitzenwochen mit anschließendem Ausfall.',
      live: s => s?.analytics ? `Letzte 7 Tage: ${_infoFmt(s.analytics.rolling7dHours, 1)} Std.` : ''
    },
    weeklyLoad: {
      title: 'Gesamt-Trainingslast pro Kalenderwoche',
      what: 'Kombiniert Trainingsdauer und Intensität (Garmin Training Load bzw. HF-zonengewichtete Last) über die letzten 12 Wochen.',
      target: 'Welliger Aufbau: 3 Aufbauwochen gefolgt von 1 Entlastungswoche (~70 % Last) für optimale Superkompensation.',
      tip: 'Schützt vor schleichender Überlastung, besonders in der Einlagen-Eingewöhnungsphase.',
      live: s => {
        const prog = s?.analytics?.progression12w || [];
        const cur = prog[prog.length - 1];
        return cur ? `Aktuelle Woche (${cur.label}): Last ${cur.load} (${_infoFmt(cur.hours, 1)} Std).` : '';
      }
    },
    consistency: {
      title: 'Trainings-Konstanz (Aktive Sporttage/Woche)',
      what: 'Zählt die Anzahl der Tage pro Woche mit mindestens einer gezielten Trainingseinheit (≥ 10 Min) im 4-Wochen-Schnitt.',
      target: 'Ziel: mindestens 4–5 aktive Sporttage pro Woche bei 2 bewussten Erholungstagen.',
      tip: 'Hohe Konstanz ist der stärkste Prädiktor für nachhaltige Marathon- und 70.3-Steigerung.',
      live: s => {
        const c = (s?.analytics?.overallSportCards || []).find(x => x.info === 'consistency');
        return c ? `Aktuell: ${c.value} (${c.sub}).` : '';
      }
    },
    polarization: {
      title: '80/20 Intensitäts-Verteilung (28 Tage)',
      what: 'Zeigt die Verteilung deiner Ausdauer-Minuten auf Grundlage (Z1–Z2), Grauzone (Z3) und intensive Reize (Z4–Z5) auf Basis deiner Spiroergometrie.',
      target: 'Polarisierter Ausdauer-Standard: ~80 % locker in Z1–Z2, wenig Z3-Grauzone, ~15–20 % gezielte Qualität in Z4–Z5.',
      tip: 'Zu viel „mittelschnelles“ Training in Z3 ermüdet unverhältnismäßig stark bei geringerem Grundlageneffekt.',
      live: s => {
        const p = s?.analytics?.polarization;
        return p ? `Letzte 28T: ${p.z1_z2_pct} % Z1–Z2 · ${p.z3_gray_pct} % Z3 · ${p.z4_z5_pct} % Z4–Z5 (Z2 ≤ ${p.ref_z2_max} · Z3 ≤ ${p.ref_z3_max} bpm).` : '';
      }
    },
    vo2max: {
      title: 'VO2max (Maximale Sauerstoffaufnahme)',
      what: 'Maß für deine maximale aerobe Leistungsfähigkeit in ml Sauerstoff pro kg Körpergewicht und Minute.',
      target: 'Solider Marathon-/70.3-Bereich (30 J.): 45–52 ml/kg/min (gut trainiert), > 52 ml/kg/min (ambitioniert).',
      tip: 'Steigt langfristig durch viel Z2-Umfang, gezielte Schwellen-/VO2max-Reize und geringeres Körperfett.',
      live: s => `Aktuell: Laufen ${s?.analytics?.vo2maxRun || '--'} · Radfahren ${s?.analytics?.vo2maxBike || '--'} ml/kg/min.`
    },
    zones: {
      title: 'Aktive Herzfrequenzzonen (Spiroergometrie)',
      what: 'Deine individuell gemessenen Schwellenwerte (VT1 = aerobe Schwelle, VT2 = anaerobe Schwelle) und 5 Trainingszonen je Disziplin.',
      target: 'Grundlagenläufe konsequent in Z2 (unterhalb VT1/Z2-Obergrenze) halten – auch wenn es sich am Anfang sehr locker anfühlt.',
      tip: 'Lade nach jeder neuen Leistungsdiagnostik einfach das PDF im Tab Körper hoch – die Zonen aktualisieren sich automatisch.',
      live: s => {
        const lz = s?.analytics?.latestZones?.Laufen;
        return lz ? `Laufen Z2 (Grundlage): ${lz.Z2_GA1 || '--'} · VT1/VT2: ${lz.VT1_Schwelle || '--'} / ${lz.VT2_Schwelle || '--'}.` : 'Noch keine Spiroergometrie hinterlegt.';
      }
    },
    gear: {
      title: 'Ausrüstungs- & Einlagen-Tracking',
      what: 'Summiert automatisch die gelaufenen/gefahrenen Kilometer je Laufschuh, Rennrad und für deine orthopädischen Einlagen (seit 13.11.2026).',
      target: 'Laufschuhe bei ca. 600–700 km rotieren/tauschen (Dämpfungsverlust); Einlagen nach ~800–1.000 km beim Orthopädieschuhmacher prüfen lassen.',
      tip: 'Zwei rotierende Paar Laufschuhe reduzieren das Risiko für Überlastungsbeschwerden messbar.',
      live: s => `Einlagen-Laufleistung seit 13.11.2026: ${_infoFmt(s?.analytics?.inlaysKmTotal, 1)} km.`
    },

    /* ---------- SPORTART 1: LAUFEN ---------- */
    runCadence: {
      title: 'Schrittfrequenz / Kadenz (Laufen)',
      what: 'Anzahl der Bodenkontakte pro Minute (beide Füße zusammen). Kurze Auslauf-Ausreißer (< 1,5 km / < 130 spm) werden automatisch herausgefiltert.',
      target: 'Optimal für gelenkschonendes Laufen: 168–182 spm (je nach Körpergröße von 185 cm bereits ab ~168–172 spm sehr stark).',
      tip: 'Eine um 5–10 % höhere Kadenz verkürzt den Schritt vor dem Körperschwerpunkt (Overstriding) und entlastet Knie, Schienbein & Fußgewölbe sofort.',
      live: () => { const m = _findSportMetric('Laufen', 'kadenz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    runGct: {
      title: 'Bodenkontaktzeit (GCT)',
      what: 'Dauer in Millisekunden, die dein Fuß bei jedem Schritt am Boden bleibt (gemessen über Garmin Forerunner / HRM-Brustgurt).',
      target: 'Optimal für effiziente Hobbyläufer: 210–260 ms. Kürzere Zeiten bedeuten reaktiveren Abdruck und weniger Einsinken im Fußgewölbe.',
      tip: 'Sinkt automatisch mit steigender Schrittfrequenz, kräftiger Waden-/Fußmuskulatur (Kurzer Fuß, Wadenheben) und schnellerem Tempo.',
      live: () => { const m = _findSportMetric('Laufen', 'bodenkontakt'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    runVertRatio: {
      title: 'Vertikalverhältnis (Laufökonomie)',
      what: 'Verhältnis deiner Auf- und Abbewegung (vertikale Oszillation) zur Schrittlänge in Prozent – zeigt, wie viel Energie nach oben statt nach vorne geht.',
      target: 'Optimal: 6,0–8,5 %. Niedrigere Werte bedeuten einen flacheren, ökonomischeren Laufstil mit geringeren Aufprallkräften.',
      tip: 'Laufbild-Cue: „Flach über den Boden gleiten“, leichte Vorlage aus dem Sprunggelenk und höhere Kadenz.',
      live: () => { const m = _findSportMetric('Laufen', 'vertikal'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    runHr: {
      title: 'Ø Herzfrequenz (Laufen)',
      what: 'Durchschnittlicher Puls deiner Läufe der letzten 28 Tage im Vergleich zu deiner individuellen Zone-2-Obergrenze aus der Spiroergometrie.',
      target: 'Grundlagen- und Long-Runs konsequent bei oder unterhalb deiner Z2-Obergrenze halten.',
      tip: 'Bleibt die HF bei gleicher Pace über Wochen niedriger, wächst deine aerobe Basis messbar.',
      live: () => { const m = _findSportMetric('Laufen', 'herzfrequenz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    runVo2max: {
      title: 'VO2max (Laufen)',
      what: 'Geschätzte maximale Sauerstoffaufnahme aus deinen GPS-Läufen und deiner Spiroergometrie.',
      target: 'Marathon-Zielbereich: 45–52 ml/kg/min.',
      tip: 'Wächst zuverlässig durch konstante Z2-Kilometer plus 1 gezielten Tempo-/Intervallreiz pro Woche.',
      live: s => `Aktueller Stand: ${s?.analytics?.vo2maxRun ? s.analytics.vo2maxRun + ' ml/kg/min' : '--'}.`
    },
    runEff: {
      title: 'Aerobe Effizienz (Laufen)',
      what: 'Verhältnis aus Laufgeschwindigkeit (m/min) und durchschnittlicher Herzfrequenz (bpm) – zeigt, wie viele Meter du pro Herzschlag zurücklegst.',
      target: 'Zielwert: ≥ 1,10 m/bpm (entscheidend ist vor allem ein stabil steigender Trend über 4–12 Wochen).',
      tip: 'Der objektivste Fortschritts-Indikator im Grundlagentraining, weil er Pace und Puls zusammenführt.',
      live: () => { const m = _findSportMetric('Laufen', 'effizienz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (Ziel ≥ 1,10 m/bpm).` : ''; }
    },
    runWeeklyKm: {
      title: 'Lauf-Kilometer pro Kalenderwoche',
      what: 'Summe aller GPS- und Laufband-Kilometer pro Kalenderwoche im 12-Wochen-Verlauf.',
      target: 'Wöchentliche Steigerung maximal +10 bis +12 % (während der Einlagen-Adaption besonders behutsam), alle 3–4 Wochen eine Entlastungswoche.',
      tip: 'Für den Trollinger Marathon ist ein stabiler, schmerzfreier Aufbau wichtiger als einzelne Rekordwochen.',
      live: s => {
        const st = s?.analytics?.sportStats?.Laufen;
        return st ? `Letzte 28 Tage: ${_infoFmt(st.totalKm, 1)} km in ${st.count} ${st.count === 1 ? 'Einheit' : 'Einheiten'} (Ø Pace ${st.avgPaceStr} /km).` : '';
      }
    },
    runWeeklyElev: {
      title: 'Lauf-Höhenmeter pro Kalenderwoche',
      what: 'Kumulierte Höhenmeter bergauf je Kalenderwoche – entscheidend für die Vorbereitung auf wellige Strecken wie den Trollinger Marathon (+442 HM).',
      target: 'Mindestens 100–150 HM/Woche im regulären Aufbau, um Bergauf-Kraft und Bergab-Exzentrik (Quadrizeps/Knie) anzupassen.',
      tip: 'Bergab kontrolliert mit hoher Kadenz und kurzen Schritten laufen, um Kniespitzen zu vermeiden.',
      live: s => {
        const arr = s?.analytics?.sportStats?.Laufen?.weeklyElev12w || [];
        const sum4 = arr.slice(-4).reduce((sum, x) => sum + Number(x.v || 0), 0);
        return `Letzte 4 Wochen gesamt: ${Math.round(sum4)} HM (Ø ${Math.round(sum4 / 4)} HM/Woche).`;
      }
    },

    /* ---------- SPORTART 2: RADFAHREN ---------- */
    bikePower: {
      title: 'Ø Leistung in Watt (Radfahren)',
      what: 'Durchschnittliche mechanische Tretleistung deiner Outdoor- und Peloton-Bike+-Fahrten der letzten 28 Tage.',
      target: 'Grundlagen-Zielbereich (GA1): 160–230 W (je nach Trainingsstand & Körpergewicht ~2,0–2,7 W/kg).',
      tip: 'Watt reagiert sofort und ohne Puls-Verzögerung – ideal, um Intervalle und 70.3-Pacing punktgenau zu steuern.',
      live: () => { const m = _findSportMetric('Radfahren', 'leistung'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    bikeCadence: {
      title: 'Trittfrequenz / Kadenz (Radfahren)',
      what: 'Kurbelumdrehungen pro Minute (rpm). Bestimmt, ob die Leistung über Kraft (niedrige rpm) oder Herzkreislauf/Schnellkraft (höhere rpm) erzeugt wird.',
      target: 'Gelenkschonender Idealbereich: 82–95 rpm (schont Knie/Patellasehne und hält die Beine frisch für das Laufen).',
      tip: 'Unter 80 rpm steigt der Anpressdruck im Kniegelenk deutlich – lieber einen Gang leichter und flüssiger treten.',
      live: () => { const m = _findSportMetric('Radfahren', 'trittfrequenz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    bikeSpeed: {
      title: 'Ø Tempo (Radfahren)',
      what: 'Durchschnittsgeschwindigkeit in km/h über deine Rad-Einheiten der letzten 28 Tage (Outdoor & Peloton Bike+).',
      target: 'Ironman-70.3-Aufbau: 25–31 km/h in der Grundlage bei ruhiger Aeroposition.',
      tip: 'Outdoor stark abhängig von Wind und Höhenmetern – daher Tempo immer zusammen mit Watt und Herzfrequenz bewerten.',
      live: () => { const m = _findSportMetric('Radfahren', 'tempo'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    bikeHr: {
      title: 'Ø Herzfrequenz (Radfahren)',
      what: 'Durchschnittspuls auf dem Rad im Abgleich zu deiner radspezifischen Zone-2-Obergrenze (ca. 6–10 bpm tiefer als beim Laufen).',
      target: 'GA1-Grundlage konsequent bei oder unterhalb deiner Rad-Z2-Grenze fahren.',
      tip: 'Radfahren in Z2 ist die perfekte gelenkschonende Ergänzung, um den aeroben Motor ohne Stoßbelastung auszubauen.',
      live: () => { const m = _findSportMetric('Radfahren', 'herzfrequenz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    bikeVo2max: {
      title: 'VO2max (Radfahren)',
      what: 'Radspezifische maximale Sauerstoffaufnahme (wird von Garmin berechnet, sobald Leistung in Watt und Herzfrequenz zusammen vorliegen).',
      target: '70.3-Zielbereich: 45–55 ml/kg/min.',
      tip: 'Zeigt sich automatisch, sobald Outdoor-Fahrten mit Powermeter oder entsprechende Watt-Einheiten über Garmin Connect einlaufen.',
      live: s => `Aktueller Stand: ${s?.analytics?.vo2maxBike ? s.analytics.vo2maxBike + ' ml/kg/min' : 'Noch kein Watt-VO2max in Garmin'}.`
    },
    bikeDist: {
      title: 'Distanz pro Radeinheit (28 Tage)',
      what: 'Einzeldistanzen deiner Radfahrten (Peloton Bike+ & Cube Attain) der letzten 4 Wochen.',
      target: 'Kürzere 30–45-Min-Rides unter der Woche als Stoffwechselreiz, am Wochenende perspektivisch 60–90 km für den 70.3.',
      tip: 'Ab 75 Min Fahrzeit frühzeitig mit 50–70 g Kohlenhydraten pro Stunde versorgen.',
      live: s => {
        const st = s?.analytics?.sportStats?.Radfahren;
        return st ? `Letzte 28 Tage: ${_infoFmt(st.totalKm, 1)} km in ${st.count} ${st.count === 1 ? 'Einheit' : 'Einheiten'} (${st.totalMin} Min).` : '';
      }
    },
    bikeWeeklyKm: {
      title: 'Rad-Kilometer pro Kalenderwoche',
      what: 'Kombinierter Wochenumfang aus Garmin Outdoor-Fahrten und importierten Peloton-Bike+-Sessions.',
      target: 'Im Winter/Frühjahr 40–80 km/Woche als stoßfreie Basis; im 70.3-Fokus 100–160 km/Woche.',
      tip: 'Perfektes Ausweichtraining, wenn Fuß oder Knie nach dem Laufen eine Stoßpause brauchen.',
      live: s => {
        const st = s?.analytics?.sportStats?.Radfahren;
        return st ? `Letzte 28 Tage: ${_infoFmt(st.totalKm, 1)} km (Ø ${_infoFmt(st.totalKm / 4, 1)} km/Woche).` : '';
      }
    },

    /* ---------- SPORTART 3: SCHWIMMEN ---------- */
    swimCount: {
      title: 'Schwimm-Einheiten (28 Tage)',
      what: 'Anzahl deiner absolvierten Schwimm-Sessions in den letzten 4 Wochen.',
      target: 'Basis-Ziel: mindestens 4 Einheiten/28 Tage (jeden Samstag fest im Plan); für schnelle Kraul-Fortschritte ideal 2×/Woche.',
      tip: 'Im Schwimmen zählt Häufigkeit und Wassergefühl deutlich mehr als einzelne sehr lange Einheiten.',
      live: s => {
        const st = s?.analytics?.sportStats?.Schwimmen;
        return st ? `Letzte 28 Tage: ${st.count} ${st.count === 1 ? 'Einheit' : 'Einheiten'} (${st.totalMeters} m gesamt).` : '';
      }
    },
    swimDur: {
      title: 'Ø Dauer pro Schwimmeinheit',
      what: 'Durchschnittliche Wasserzeit pro Session in Minuten.',
      target: 'Optimal für Technik & Basisaufbau: 40–55 Minuten mit sauberen Technikblöcken und kurzen Pausen am Beckenrand.',
      tip: 'Sobald die Technik ermüdet (absinkende Hüfte), lieber kurze Technik-Intervalle (50–100 m) statt Dauerschwimmen machen.',
      live: () => { const m = _findSportMetric('Schwimmen', 'dauer'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    swimPace: {
      title: 'Ø Pace pro 100 m (Schwimmen)',
      what: 'Durchschnittliche Zeit je 100 Meter (inkl. Pausen aus der Gesamtzeit) – der zentrale Fortschritts-Indikator im Kraulschwimmen.',
      target: 'Kraul-Aufbau Richtung Ironman 70.3 (1,9 km): schrittweise Richtung 2:00–2:30 min/100 m entwickeln.',
      tip: 'Wasserlage, ruhiges Ausatmen ins Wasser und langer Gleitzug bringen mehr Geschwindigkeit als kräftiger Beinschlag.',
      live: () => { const m = _findSportMetric('Schwimmen', 'pace'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    swimHr: {
      title: 'Ø Herzfrequenz (Schwimmen)',
      what: 'Durchschnittspuls im Wasser (durch horizontale Lage und Wasserkühlung typischerweise 10–15 bpm niedriger als beim Laufen).',
      target: 'Ruhiger Technik- & Grundlagenpuls: ≤ Z2-Schwimmgrenze.',
      tip: 'Ein stark steigender Puls bei langsamer Pace deutet meist auf Atemnot/unvollständiges Ausatmen unter Wasser hin.',
      live: () => { const m = _findSportMetric('Schwimmen', 'herzfrequenz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },
    swimDist: {
      title: 'Schwimm-Distanz pro Einheit (Meter)',
      what: 'Geschwommene Meter je Einheit in den letzten 28 Tagen.',
      target: 'Aufbauphase: 1.000–1.500 m je Einheit; vor dem 70.3 regelmäßig 1.800–2.200 m.',
      tip: 'Pull-Buoy hilft enorm, die Hüfte hochzuhalten und die Beine zwischen den Lauftagen komplett zu schonen.',
      live: s => {
        const st = s?.analytics?.sportStats?.Schwimmen;
        return st ? `Letzte 28 Tage: ${st.totalMeters} m gesamt (${st.count} ${st.count === 1 ? 'Einheit' : 'Einheiten'}).` : '';
      }
    },
    swimWeeklyM: {
      title: 'Schwimm-Meter pro Kalenderwoche',
      what: 'Wöchentlicher Schwimmumfang in Metern über die letzten 12 Wochen.',
      target: 'Ziel im Grundaufbau: konstant 1.000–2.000 m pro Woche.',
      tip: 'Auch eine kurze, konzentrierte 35-Minuten-Technikeinheit erhält dein Wassergefühl perfekt.',
      live: s => {
        const st = s?.analytics?.sportStats?.Schwimmen;
        return st ? `4-Wochen-Schnitt: ${Math.round((st.totalMeters || 0) / 4)} m pro Woche.` : '';
      }
    },

    /* ---------- SPORTART 4: KRAFTTRAINING ---------- */
    strengthCount: {
      title: 'Krafttraining-Einheiten (28 Tage)',
      what: 'Anzahl deiner absolvierten Kraft-Sessions in den letzten 4 Wochen (Montag Tag B Oberkörper/Rumpf, Donnerstag Tag A Beinkraft/Fußstabilität).',
      target: 'Ziel: 8 Einheiten in 28 Tagen (2×/Woche) – der wichtigste Verletzungsschutz für Marathon & Muskelerhalt im Defizit.',
      tip: 'Bei müden Laufbeinen ist Tag B (Zugkette & Rumpf-Anti-Rotation) fast immer problemlos machbar.',
      live: s => {
        const st = s?.analytics?.sportStats?.Krafttraining;
        return st ? `Letzte 28 Tage: ${st.count} ${st.count === 1 ? 'Einheit' : 'Einheiten'} (Ziel: 8×).` : '';
      }
    },
    strengthDur: {
      title: 'Krafttraining Dauer (Minuten)',
      what: 'Trainingsdauer pro Kraft-Session im 28-Tage-Schnitt und Einzelverlauf.',
      target: 'Optimal: 40–55 Minuten fokussiert mit sauberer Technik und 90–120 Sek Satzpausen.',
      tip: 'Qualität schlägt Volumen: kontrollierte Beinachse und volle Rumpfspannung sind wichtiger als zusätzliche Übungen.',
      live: s => {
        const st = s?.analytics?.sportStats?.Krafttraining;
        return st ? `Letzte 28 Tage: Ø ${st.avgDur} Min/Einheit (${st.totalMin} Min gesamt).` : '';
      }
    },
    strengthHr: {
      title: 'Ø Herzfrequenz (Krafttraining)',
      what: 'Durchschnittspuls während deiner Kraft-Einheiten in den letzten 28 Tagen.',
      target: 'Typischer Kraft-/Stabilitätsbereich: 95–130 bpm (Beinkraft Tag A meist etwas höher als Oberkörper Tag B).',
      tip: 'Ein ruhiger Puls zwischen den Sätzen zeigt gute Erholung; Krafttraining soll kein Ersatz-Cardio sein.',
      live: () => { const m = _findSportMetric('Krafttraining', 'herzfrequenz'); return m ? `28-Tage-Schnitt: ${m.displayValue} (${m.refText}).` : ''; }
    },

    /* ---------- KÖRPER: OURA, BODY SCAN, BPM & BLUTWERTE ---------- */
    bodyScience: {
      title: 'Körper-Werteübersicht (3 Geräte-Säulen)',
      what: 'Vereint 1. Oura Ring (Erholung & Schlafphasen), 2. Withings Body Scan (Body Recomposition & Gefäße) und 3. Withings BPM Connect (tageskonsolidierter Blutdruck).',
      target: 'Alle Werte werden nach sportmedizinischen Referenzbereichen bewertet; Trends zeigen dir, ob Training und Ernährung greifen.',
      tip: 'Die 3 Verlaufs-Karten darunter lassen sich einzeln oder alle gleichzeitig aufklappen.',
      live: s => {
        const dd = s?.analytics?.bodyData?.deviceDates;
        return dd ? `Datenstand: Oura ${fmtDateDM(dd.oura)} · Body Scan ${fmtDateDM(dd.bodyScan)} · BPM ${fmtDateDM(dd.bpm)}.` : '';
      }
    },
    ouraReadiness: {
      title: 'Oura Tages-Bereitschaft (Readiness)',
      what: 'Gesamtbewertung (0–100) deiner körperlichen Erholung aus Ruhepuls, HRV, Schlaf, Körpertemperatur und Vorbelastung.',
      target: 'Optimal: ≥ 75 · Moderat: 65–74 · Erholungsbedarf: < 65.',
      tip: 'Ein plötzlicher Abfall um > 10 Punkte kombiniert mit erhöhter Temperatur ist oft ein Frühwarnsignal für Infekte.',
      live: s => {
        const r = s?.analytics?.bodyData?.latestRaw?.oReady;
        return r ? `Heute: ${r} / 100 (Ziel ≥ 75).` : 'Noch keine Oura-Daten für diesen Tag.';
      }
    },
    ouraSleepScore: {
      title: 'Oura Schlaf-Score',
      what: 'Qualitätsbewertung (0–100) aus Gesamtschlaf, Effizienz, Tief-/REM-Anteil, Einschlaflatenz und nächtlicher Ruhe.',
      target: 'Optimal für Ausdauerathleten: ≥ 80 / 100.',
      tip: 'Konstante Bettgehzeiten und ein kühles Schlafzimmer sind die größten Hebel.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.oSleepScore;
        return v ? `Heute: ${v} / 100 (Ziel ≥ 80).` : 'Noch keine Schlaf-Daten für diesen Tag.';
      }
    },
    ouraPhases: {
      title: 'Tiefschlaf & REM-Schlaf (21 Tage)',
      what: 'Stellt körperliche Regeneration (Tiefschlaf: Muskel-, Sehnen- & Immunreparatur) und neuronale Erholung (REM: Motorik & Nervensystem) direkt gegenüber.',
      target: 'Jeweils ≥ 90 Minuten pro Nacht (~18–25 % der Gesamtschlafdauer).',
      tip: 'Beide Phasen reagieren sensibel auf späte Mahlzeiten, Stress und zu kurze Schlafdauer (< 7 Std).',
      live: s => {
        const r = s?.analytics?.bodyData?.latestRaw;
        return (r?.oDeep || r?.oRem) ? `Heute: Tiefschlaf ${r.oDeep || '--'} Min (${r.deepPct || 0} %) · REM ${r.oRem || '--'} Min (${r.remPct || 0} %).` : '';
      }
    },
    ouraHrv: {
      title: 'HRV (Herzfrequenzvariabilität · Nacht-Schnitt)',
      what: 'Misst in Millisekunden die feinen Abstände zwischen den Herzschlägen – der sensibelste Marker für dein vegetatives Nervensystem (Parasympathikus).',
      target: 'Entscheidend ist der Vergleich zu deiner persönlichen, um Krankheitstage bereinigten gesunden 30-Tage-Basis (≤ −5 % = grün).',
      tip: 'Abfälle von ≥ 10 % unter Basis zeigen Stress, Überlastung oder Infektabwehr an – dann konsequent drosseln.',
      live: s => {
        const a = s?.analytics;
        const h = a?.bodyData?.latestRaw?.oHrv;
        const excl = a?.hrvExcludedSickDays > 0 ? ` (gesunde Basis ohne ${a.hrvExcludedSickDays} Krankheitstage)` : '';
        return h ? `Heute: ${h} ms · 30T-Basis: ${_infoFmt(a.hrvBase30, 1)} ms (${a.hrvDeltaPct >= 0 ? '+' : ''}${a.hrvDeltaPct} % 7T)${excl}.` : '';
      }
    },
    ouraRhr: {
      title: 'Niedrigster Ruhepuls (Nacht)',
      what: 'Der tiefste Herzfrequenz-Wert während deines nächtlichen Schlafs.',
      target: 'Sehr gute Ausdauer-Ökonomie: ≤ 52 bpm. Ein Anstieg um +4 bis +6 bpm über Basis warnt vor Stress oder Infekt.',
      tip: 'Späte schwere Mahlzeiten, Alkohol oder intensives Abendtraining heben den nächtlichen Ruhepuls deutlich an.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.oRhr;
        return v ? `Heute: ${v} bpm (Ziel ≤ 52 bpm).` : '';
      }
    },
    ouraSleepDur: {
      title: 'Schlafdauer',
      what: 'Reine nächtliche Schlafzeit (ohne Wachphasen) in Stunden.',
      target: 'Im Marathon- & 70.3-Training: 7,5–8,5 Stunden pro Nacht.',
      tip: 'Unter 6,5 Std steigt das Verletzungsrisiko messbar an und die Glykogen- sowie Hormonregeneration leidet.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.oSleep;
        return v ? `Heute: ${_infoFmt(v, 1)} Std (Ziel 7,5–8,5 Std).` : '';
      }
    },
    ouraDeep: {
      title: 'Tiefschlaf (Minuten & Anteil)',
      what: 'Schlafphase mit höchster Wachstumshormon-Ausschüttung – zuständig für Muskel-, Sehnen- und Gewebereparatur.',
      target: 'Optimal: ≥ 90 Minuten (ca. 18–25 % der Schlafdauer).',
      tip: 'Regelmäßiges Ausdauer-/Krafttraining und abendliches Glycin/Magnesium fördern den Tiefschlaf.',
      live: s => {
        const r = s?.analytics?.bodyData?.latestRaw;
        return r?.oDeep ? `Heute: ${r.oDeep} Min (${r.deepPct} % vom Schlaf · Ziel ≥ 90 Min).` : '';
      }
    },
    ouraRem: {
      title: 'REM-Schlaf (Minuten & Anteil)',
      what: 'Zentral für neuronale Erholung, motorisches Lernen (z. B. Lauftechnik, Kraulen) und emotionale Balance.',
      target: 'Optimal: ≥ 90 Minuten (ca. 20–25 % der Schlafdauer).',
      tip: 'Der meiste REM-Schlaf liegt in den letzten beiden Schlafstunden – frühzeitiges Aufwecken kappt vor allem REM.',
      live: s => {
        const r = s?.analytics?.bodyData?.latestRaw;
        return r?.oRem ? `Heute: ${r.oRem} Min (${r.remPct} % vom Schlaf · Ziel ≥ 90 Min).` : '';
      }
    },
    ouraTemp: {
      title: 'Nächtliche Temperaturabweichung',
      what: 'Abweichung deiner Hauttemperatur von deiner persönlichen Basislinie in °C.',
      target: 'Normalbereich: −0,30 bis +0,30 °C. Ab +0,50 °C erhöhtes Infektrisiko – Trainingsstopp prüfen!',
      tip: 'Einer der zuverlässigsten Frühindikatoren, noch bevor Fieber oder Halskratzen spürbar werden.',
      live: s => {
        const t = s?.analytics?.bodyData?.latestRaw?.oTemp;
        return (t !== null && t !== undefined) ? `Heute: ${t > 0 ? '+' : ''}${_infoFmt(t, 2)} °C.` : '';
      }
    },
    bodyWeight: {
      title: 'Gewicht & Body Recomposition',
      what: 'Körpergewicht aus deiner Withings Body Scan Waage (tages-dedupliziert). Wird stets im 30-Tage-Kontext mit Muskel- % und Körperfett- % interpretiert.',
      target: 'Langfristiges Wettkampfziel: ~80,0 kg ohne Verlust von Muskelmasse.',
      tip: 'Steigt Muskel- % während Fett- % sinkt (Recomp), machst du echten Fortschritt – auch wenn die Waage kurz stagniert.',
      live: s => {
        const r = s?.analytics?.bodyData?.recompSummary;
        const vs = r?.refLabel ? ` (vs. ${r.refLabel})` : '';
        return r?.weight ? `Aktuell: ${_infoFmt(r.weight, 1)} kg · ${r.shortLine || ''}${vs}.` : '';
      }
    },
    bodyMusclePct: {
      title: 'Muskelmasse (% & kg)',
      what: 'Prozentualer Anteil und absolute Kilogramm der Muskelmasse laut Withings Body Scan.',
      target: 'Im Defizit stabil halten oder leicht steigern (≥ 75 % bei sinkendem KFA).',
      tip: 'Hohe Eiweißzufuhr (155–160 g/Tag), 2× Krafttraining/Woche und ein moderates Defizit schützen deine Muskulatur.',
      live: s => {
        const r = s?.analytics?.bodyData?.recompSummary;
        return r?.musclePct ? `Aktuell: ${_infoFmt(r.musclePct, 1)} % (${_infoFmt(r.muscle, 1)} kg).` : '';
      }
    },
    bodyFatPct: {
      title: 'Körperfettanteil (KFA %) & Fettmasse',
      what: 'Prozentualer Fettanteil und absolute Fettmasse in kg.',
      target: 'Ambitionierter Ausdauerbereich (Männer, 30 J.): 12–17 % (gesundes Optimum für Marathon & 70.3).',
      tip: 'Einzelmessungen schwanken durch Wasserhaushalt – entscheidend ist der 30-Tage-Trend.',
      live: s => {
        const r = s?.analytics?.bodyData?.recompSummary;
        return r?.kfa ? `Aktuell: ${_infoFmt(r.kfa, 1)} % (${_infoFmt(r.fatMass, 1)} kg).` : '';
      }
    },
    ffmi: {
      title: 'FFMI (Fettfreier Masse-Index)',
      what: 'Setzt deine fettfreie Masse ins Verhältnis zur Körpergröße (kg / m²) – deutlich aussagekräftiger als der BMI bei Sportlern.',
      target: 'Optimal für trainierte Ausdauerathleten: 19,0–21,5.',
      tip: 'Bleibt dein FFMI beim Abnehmen stabil oder steigt sogar, verlierst du praktisch reines Körperfett.',
      live: s => {
        const r = s?.analytics?.bodyData?.latestRaw;
        return r?.ffmi ? `Aktuell: ${_infoFmt(r.ffmi, 1)} (Fettfreie Masse: ${_infoFmt(r.ffm, 1)} kg · BMI ${_infoFmt(r.bmi, 1)}).` : '';
      }
    },
    muscleFatRatio: {
      title: 'Muskel / Fett-Ratio',
      what: 'Verhältnis von absoluter Muskelmasse zu absoluter Fettmasse.',
      target: 'Starkes Ausdauer-Zielverhältnis: > 3,5 : 1.',
      tip: 'Steigt diese Ratio kontinuierlich, verbessert sich dein Leistungsgewicht (W/kg) auf dem Rad und beim Laufen.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.muscleFatRatio;
        return v ? `Aktuell: ${_infoFmt(v, 1)} : 1 (Ziel > 3,5 : 1).` : '';
      }
    },
    visceral: {
      title: 'Viszeralfett-Index',
      what: 'Schätzt das stoffwechselaktive Bauchfett rund um die inneren Organe.',
      target: 'Optimal: ≤ 5 · Normal: 6–9 · Erhöht: ≥ 10.',
      tip: 'Reagiert besonders schnell positiv auf Z2-Ausdauertraining, Schlaf und Verzicht auf raffinierten Zucker.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.visceral;
        return v ? `Aktuell: ${_infoFmt(v, 1)} (Optimal ≤ 5).` : '';
      }
    },
    pwv: {
      title: 'Pulswellengeschwindigkeit (PWV & Gefäßalter)',
      what: 'Misst die Elastizität deiner Arterien in Metern pro Sekunde (Withings Body Scan). Je niedriger die PWV, desto elastischer die Gefäße.',
      target: 'Optimal (30 J.): ≤ 6,5 m/s · Altersgerecht: 6,6–7,5 m/s.',
      tip: 'Ausdauertraining, Omega-3, ausreichend Kalium und gute Blutdruckwerte halten die Gefäße dauerhaft jung.',
      live: s => {
        const r = s?.analytics?.bodyData?.latestRaw;
        return r?.pwv ? `Aktuell: ${_infoFmt(r.pwv, 1)} m/s${r.vAge ? ' · Gefäßalter ' + r.vAge + ' J.' : ''}.` : '';
      }
    },
    nerve: {
      title: 'Nervengesundheit (Electrochemical Skin Conductance)',
      what: 'Bewertet die Aktivität der kleinen Nervenfasern in den Füßen über die Schweißdrüsen-Leitfähigkeit (0–100).',
      target: 'Optimal: ≥ 70 / 100 · Normbereich: 50–69.',
      tip: 'Gute Blutzuckerkontrolle, Vitamin B12 und regelmäßige Bewegung halten den Score dauerhaft hoch.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.nerve;
        return v ? `Aktuell: ${v} / 100 (Optimal ≥ 70).` : '';
      }
    },
    ecg: {
      title: 'EKG-Status (Withings Body Scan)',
      what: '6-Kanal-EKG-Auswertung zur Erkennung eines normalen Sinusrhythmus oder möglicher Herzrhythmus-Auffälligkeiten.',
      target: 'Normaler Sinusrhythmus.',
      tip: 'Kardiologische Befunde oder exportierte Withings-EKG-PDFs kannst du jederzeit unten im Dokumenten-Vault ablegen.',
      live: s => {
        const e = s?.analytics?.bodyData?.ecgCard;
        return e ? `Stand: ${e.value} (${e.sub}).` : '';
      }
    },
    bpAvg: {
      title: 'Blutdruck Tages-Durchschnitt (BPM Connect)',
      what: 'Konsolidiert deine 3-fach-Messungen (morgens & abends) automatisch zu einem sauberen Tages-Durchschnitt.',
      target: 'Optimal: ≤ 125/80 mmHg · Hoch-normal: bis 135/85 mmHg.',
      tip: 'Immer nach 5 Minuten ruhigem Sitzen messen – der Tages-Ø glättet natürliche Einzel-Ausreißer zuverlässig.',
      live: s => {
        const b = s?.analytics?.latestBp;
        return b ? `Aktueller Tages-Ø (${fmtDateDM(b.d)}): ${b.sys}/${b.dia} mmHg (${b.count}× Ø · ${b.sessionsLabel}).` : 'Noch keine BPM-Messung.';
      }
    },
    bpMap: {
      title: 'Mittlerer Arterieller Druck (MAP)',
      what: 'Durchschnittlicher Perfusionsdruck in den Arterien über den gesamten Herzzyklus: Diastole + 1/3 × (Systole − Diastole).',
      target: 'Optimal: 70–95 mmHg.',
      tip: 'Zeigt die tatsächliche Dauerbelastung der Organ- und Gefäßdurchblutung.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.map;
        return v ? `Aktuell: ${v} mmHg (Optimal 70–95 mmHg).` : '';
      }
    },
    bpPulsePressure: {
      title: 'Pulsdruck / Blutdruckamplitude',
      what: 'Differenz zwischen Systole und Diastole in mmHg. Spiegelt die Gefäßelastizität und das Schlagvolumen wider.',
      target: 'Optimal in Ruhe: 30–55 mmHg.',
      tip: 'Bei gut trainierten Ausdauerathleten sind Werte um 40–50 mmHg ein Zeichen für ein kräftiges Schlagvolumen.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.pulsePressure;
        return v ? `Aktuell: ${v} mmHg (Optimal 30–55 mmHg).` : '';
      }
    },
    bpPulse: {
      title: 'Ruhepuls bei Blutdruckmessung (Tages-Ø)',
      what: 'Durchschnittspuls während deiner sitzenden Blutdruckmessungen im Tagesverlauf.',
      target: 'Gute Ausdauer-Ökonomie im Tages-Sitzen: ≤ 62 bpm.',
      tip: 'Liegt naturgemäß ~8–14 bpm höher als der niedrigste nächtliche Oura-Ruhepuls.',
      live: s => {
        const v = s?.analytics?.bodyData?.latestRaw?.bpPulse;
        return v ? `Aktuell: ${v} bpm.` : '';
      }
    },
    bloodCoach: {
      title: 'Aware Blutwerte & Sport-Optimalziele',
      what: 'Trennt deine Laborwerte sauber in echte steuerbare Handlungsfelder (z. B. HDL, ApoB, LDL, Vitamin D3, Omega-3) und bekannte genetische/konstitutionelle Marker.',
      target: 'Handlungsfelder gezielt über Ernährung, Training und Supplements optimieren; genetische Marker (Lp(a), Meulengracht, Leukozyten/Neutrophile) ruhig beobachten.',
      tip: 'Nutze das Suchfeld direkt über der Liste, um jeden der 90+ Biomarker in einer Sekunde zu finden.',
      live: s => {
        const list = s?.analytics?.bloodHistory?.latestList || [];
        const act = list.filter(b => b.isOutOfRange && !b.optimalGenetic).length;
        return list.length ? `${list.length} Biomarker erfasst · ${act} steuerbare Fokus-Marker.` : 'Noch kein Labor-PDF hochgeladen.';
      }
    },
    races: {
      title: 'Wettkampf-Readiness & Strecken-Strategie',
      what: 'Verbindet deinen Countdown bis zum Start mit deinen realen 4-Wochen-Umfängen (Laufen/HM bzw. Schwimmen + Rad + Laufen für 70.3) und dem hochgeladenen GPX-Profil.',
      target: 'Strecken-Spezifik (z. B. +442 HM beim Trollinger Marathon) frühzeitig ins Wochen-Training integrieren.',
      tip: 'Du kannst für jeden Wettkampf direkt eine .gpx-Datei per Drag & Drop verknüpfen.',
      live: s => {
        const r = (s?.analytics?.races || [])[0];
        return r ? `Nächstes Rennen: ${r.Titel} in ${r.daysLeft} Tagen (${fmtDateDM(r.Zieldatum)}).` : 'Noch kein Wettkampf angelegt.';
      }
    }
  };

  function showInfoPopover(el, key) {
    const pop = document.getElementById('infoPopover');
    const info = INFO_DICT[key];
    if (!pop || !info) return;

    ACTIVE_INFO_TARGET = el;
    const liveStr = (typeof info.live === 'function' && typeof STATE !== 'undefined' && STATE) ? info.live(STATE) : '';

    pop.innerHTML = `
      <h4>${info.title}</h4>
      <div>${info.what}</div>
      ${info.target ? `<div class="pop-sec"><strong>Ziel / Referenz:</strong> ${info.target}</div>` : ''}
      ${info.tip ? `<div class="pop-sec"><strong>Praxis-Hebel:</strong> ${info.tip}</div>` : ''}
      ${liveStr ? `<div class="pop-status"><strong>Dein Stand:</strong> ${liveStr}</div>` : ''}`;

    pop.style.display = 'block';
    const rect = el.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;

    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(12, Math.min(vw - popRect.width - 12, left));

    let top = rect.bottom + 10;
    if (top + popRect.height > vh - 12) {
      top = Math.max(12, rect.top - popRect.height - 10);
    }

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function hideInfoPopover() {
    const pop = document.getElementById('infoPopover');
    if (pop) pop.style.display = 'none';
    ACTIVE_INFO_TARGET = null;
  }

  function bindInfoIcons() {
    if (INFO_BOUND) return;
    INFO_BOUND = true;

    document.addEventListener('click', e => {
      const icon = e.target.closest ? e.target.closest('.info-icon[data-info]') : null;
      if (icon) {
        e.preventDefault();
        e.stopPropagation();
        if (ACTIVE_INFO_TARGET === icon) hideInfoPopover();
        else showInfoPopover(icon, icon.dataset.info);
        return;
      }
      if (ACTIVE_INFO_TARGET && !e.target.closest('#infoPopover')) {
        hideInfoPopover();
      }
    }, true);

    document.addEventListener('mouseover', e => {
      if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
      const icon = e.target.closest ? e.target.closest('.info-icon[data-info]') : null;
      if (icon && ACTIVE_INFO_TARGET !== icon) {
        showInfoPopover(icon, icon.dataset.info);
      }
    });

    document.addEventListener('mouseout', e => {
      if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
      const icon = e.target.closest ? e.target.closest('.info-icon[data-info]') : null;
      if (icon && ACTIVE_INFO_TARGET === icon) {
        hideInfoPopover();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') hideInfoPopover();
    });

    window.addEventListener('scroll', () => {
      if (ACTIVE_INFO_TARGET) hideInfoPopover();
    }, { passive: true });
  }

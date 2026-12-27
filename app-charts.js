  const CHARTS = {};
  const BIO_SECTIONS_OPEN = { oura: false, body: false, bpm: false };

  /* ==================== THEME-PALETTE (LIGHT & DARK MODE) ==================== */
  function isDarkTheme() {
    return document.documentElement.dataset.theme === 'dark';
  }

  function getChartTheme() {
    if (isDarkTheme()) {
      return {
        ink: '#e8edf5',
        inkFill: 'rgba(232, 237, 245, 0.11)',
        green: '#4ade80',
        greenFill: 'rgba(74, 222, 128, 0.13)',
        amber: '#fbbf24',
        amberFill: 'rgba(251, 191, 36, 0.13)',
        red: '#f87171',
        redFill: 'rgba(248, 113, 113, 0.13)',
        accent: '#c8b496',
        accentFill: 'rgba(200, 180, 150, 0.15)',
        muted: '#8b96a8',
        grid: 'rgba(255, 255, 255, 0.075)',
        pointBg: '#141922',
        labelBg: 'rgba(20, 25, 34, 0.92)',
        tooltipBg: '#212938',
        tooltipTitle: '#f3e8d2',
        tooltipBody: '#ffffff',
        legendText: '#e8edf5',
        track: 'rgba(255, 255, 255, 0.10)'
      };
    }
    return {
      ink: '#1e232b',
      inkFill: 'rgba(30, 35, 43, 0.08)',
      green: '#15803d',
      greenFill: 'rgba(21, 128, 61, 0.09)',
      amber: '#b45309',
      amberFill: 'rgba(180, 83, 9, 0.09)',
      red: '#b91c1c',
      redFill: 'rgba(185, 28, 28, 0.08)',
      accent: '#8c7a62',
      accentFill: 'rgba(140, 122, 98, 0.13)',
      muted: '#6c7380',
      grid: 'rgba(31, 36, 43, 0.065)',
      pointBg: '#ffffff',
      labelBg: 'rgba(255, 255, 255, 0.94)',
      tooltipBg: '#181c22',
      tooltipTitle: '#f3e8d2',
      tooltipBody: '#ffffff',
      legendText: '#1e232b',
      track: 'rgba(31, 36, 43, 0.09)'
    };
  }

  function statusColorForTheme(status) {
    const th = getChartTheme();
    if (status === 'green') return th.green;
    if (status === 'amber' || status === 'high_amber') return th.amber;
    if (status === 'red' || status === 'high_red') return th.red;
    return th.ink;
  }

  /* ==================== AT-A-GLANCE HERO RING (72x72) & VERZERRUNGSFREIE ACWR-SKALA ==================== */
  function renderHeroRingSvg(pct, centerText, subText, status) {
    const th = getChartTheme();
    const clamped = (pct === null || pct === undefined || isNaN(Number(pct)))
      ? 0
      : Math.max(0, Math.min(100, Number(pct)));
    const r = 30;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - clamped / 100);
    const stroke = statusColorForTheme(status);
    const cleanCenter = String(centerText || '--').replace(/\s+%/g, '%');
    const fontSize = cleanCenter.length >= 4 ? '12' : '13.5';

    return `<svg class="hero-ring-svg" viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="${r}" fill="none" stroke="${th.track}" stroke-width="4.5"/>
      ${clamped > 0 ? `<circle cx="36" cy="36" r="${r}" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 36 36)"/>` : ''}
      <text x="36" y="${subText ? '34' : '40'}" text-anchor="middle" class="hero-ring-val" style="font-size:${fontSize}px;">${cleanCenter}</text>
      ${subText ? `<text x="36" y="46" text-anchor="middle" class="hero-ring-sub">${subText}</text>` : ''}
    </svg>`;
  }

  function renderAcwrSweetspotSvg(acwrVal, status) {
    const v = Number(acwrVal);
    const hasVal = !isNaN(v) && v >= 0;
    const minS = 0.5, maxS = 1.8, span = maxS - minS;
    const toPct = val => ((Math.max(minS, Math.min(maxS, val)) - minS) / span) * 100;

    const p08 = toPct(0.8);
    const p13 = toPct(1.3);
    const p15 = toPct(1.5);
    const pVal = hasVal ? toPct(v) : 0;
    const dotCol = statusColorForTheme(status);

    return `<div class="acwr-gauge" aria-hidden="true">
      <div class="acwr-track">
        <span class="acwr-seg seg-ok" style="left:${p08.toFixed(2)}%;width:${(p13 - p08).toFixed(2)}%;"></span>
        <span class="acwr-seg seg-warn" style="left:${p13.toFixed(2)}%;width:${(p15 - p13).toFixed(2)}%;"></span>
        <span class="acwr-seg seg-high" style="left:${p15.toFixed(2)}%;width:${(100 - p15).toFixed(2)}%;"></span>
        ${hasVal ? `<span class="acwr-dot" style="left:${pVal.toFixed(2)}%;background:${dotCol};"></span>` : ''}
      </div>
      <div class="acwr-ticks">
        <span class="acwr-tick" style="left:${p08.toFixed(2)}%;">0,8</span>
        <span class="acwr-tick" style="left:${p13.toFixed(2)}%;">1,3</span>
        <span class="acwr-tick" style="left:${p15.toFixed(2)}%;">1,5</span>
      </div>
    </div>`;
  }

  /* ==================== CHART-HELFER & DEUTSCHE ZAHLENFORMATIERUNG ==================== */
  function fmtChartNum(val, maxDec, fixed) {
    if (val === null || val === undefined || val === '' || isNaN(Number(val))) return '--';
    const n = Number(val);
    const d = (maxDec !== undefined && maxDec !== null) ? Number(maxDec) : 1;
    if (fixed) return n.toFixed(d).replace('.', ',');
    const f = Math.pow(10, d);
    return String(Math.round(n * f) / f).replace('.', ',');
  }

  function fmtSwimPaceTick(decMin) {
    const n = Number(decMin);
    if (isNaN(n) || n < 0) return '';
    if (n === 0) return '0:00';
    const mins = Math.floor(n);
    const secs = Math.round((n - mins) * 60);
    return secs === 60 ? `${mins + 1}:00` : `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function destroyChart(id) {
    if (CHARTS[id]) {
      try { CHARTS[id].destroy(); } catch (e) {}
      delete CHARTS[id];
    }
  }

  function setChartSingleHint(canvasId, text) {
    const cv = document.getElementById(canvasId);
    if (!cv) return;
    const wrap = cv.closest('.chart-wrap, .chart-wrap-lg');
    if (!wrap || !wrap.parentElement) return;
    const prev = wrap.parentElement.querySelector(`.chart-single-hint[data-for="${canvasId}"]`);
    if (prev) prev.remove();
    if (text) {
      const div = document.createElement('div');
      div.className = 'chart-single-hint';
      div.dataset.for = canvasId;
      div.textContent = text;
      wrap.insertAdjacentElement('afterend', div);
    }
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  const refLinesPlugin = {
    id: 'refLines',
    afterDatasetsDraw(chart) {
      const lines = chart.options?.plugins?.refLines;
      if (!Array.isArray(lines) || !lines.length) return;
      const { ctx, chartArea, scales } = chart;
      const yScale = scales?.y;
      if (!yScale || !chartArea) return;
      const th = getChartTheme();

      ctx.save();
      lines.forEach(line => {
        if (line.y === null || line.y === undefined || isNaN(Number(line.y))) return;
        const yPx = yScale.getPixelForValue(Number(line.y));
        if (yPx < chartArea.top - 4 || yPx > chartArea.bottom + 4) return;

        const col = line.color || th.green;
        ctx.beginPath();
        ctx.setLineDash(line.dash || [5, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = col;
        ctx.moveTo(chartArea.left, yPx);
        ctx.lineTo(chartArea.right, yPx);
        ctx.stroke();
        ctx.setLineDash([]);

        if (line.label) {
          ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
          const tw = ctx.measureText(line.label).width;
          const padX = 6;
          const boxW = tw + padX * 2;
          const boxH = 16;
          const xPos = chartArea.right - boxW - 4;
          let yBox = yPx - boxH - 4;
          if (yBox < chartArea.top + 2) yBox = Math.min(chartArea.bottom - boxH - 2, yPx + 4);

          drawRoundedRectPath(ctx, xPos, yBox, boxW, boxH, 4);
          ctx.fillStyle = th.labelBg;
          ctx.fill();
          ctx.fillStyle = col;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(line.label, xPos + padX, yBox + boxH / 2 + 0.5);
        }
      });
      ctx.restore();
    }
  };

  function makeLineOrSingleBarChart(canvasId, points, opts = {}) {
    destroyChart(canvasId);
    const cv = document.getElementById(canvasId);
    if (!cv) return;
    const th = getChartTheme();

    const cleanPts = (points || []).filter(p => p && p.v !== null && p.v !== undefined && !isNaN(Number(p.v)));
    const color = opts.color || th.ink;
    const singleColor = opts.singleBarColor || color;
    const fillCol = opts.fill || th.inkFill;
    const dec = opts.decimals !== undefined ? opts.decimals : 1;
    const unit = opts.unit ? ' ' + opts.unit : '';
    const refLines = (opts.refLines || []).filter(r => r && r.y !== null && r.y !== undefined && !isNaN(Number(r.y)));

    if (!cleanPts.length) {
      setChartSingleHint(canvasId, 'Noch keine Messwerte im Zeitraum.');
      CHARTS[canvasId] = new Chart(cv, {
        type: 'bar',
        data: { labels: [], datasets: [{ data: [] }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }
      });
      return;
    }

    const isSingle = cleanPts.length === 1;
    setChartSingleHint(canvasId, isSingle ? 'Trendlinie ab 2 Einheiten' : '');

    const labels = cleanPts.map(p => opts.rawLabel ? p.d : fmtDateDM(p.d));
    const vals = cleanPts.map(p => Number(p.v));
    const allY = [...vals, ...refLines.map(r => Number(r.y))];
    const minY = Math.min(...allY);
    const maxY = Math.max(...allY);
    const span = Math.max(maxY - minY, Math.abs(maxY) * 0.12 || 1);
    const padLow = span * 0.16;
    const padHigh = span * 0.24;
    const sugMin = (opts.beginAtZero || isSingle) ? 0 : (opts.min !== undefined ? Math.min(opts.min, minY - padLow) : minY - padLow);
    const sugMax = opts.max !== undefined ? Math.max(opts.max, maxY + padHigh) : maxY + padHigh;

    const formatVal = v => opts.isPace ? (fmtSwimPaceTick(v) + ' /100m') : (fmtChartNum(v, dec, !!opts.fixed) + unit);

    CHARTS[canvasId] = new Chart(cv, {
      type: isSingle ? 'bar' : 'line',
      plugins: [refLinesPlugin],
      data: {
        labels,
        datasets: [{
          data: vals,
          borderColor: isSingle ? singleColor : color,
          backgroundColor: isSingle ? singleColor : fillCol,
          borderWidth: isSingle ? 0 : 2.3,
          borderRadius: isSingle ? 7 : 0,
          maxBarThickness: isSingle ? 44 : undefined,
          fill: !isSingle,
          tension: 0.32,
          pointRadius: isSingle ? 0 : (vals.length > 20 ? 2.5 : 3.5),
          pointHoverRadius: 5,
          pointBackgroundColor: th.pointBg,
          pointBorderColor: color,
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 8, right: 6 } },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          refLines,
          tooltip: {
            backgroundColor: th.tooltipBg,
            titleColor: th.tooltipTitle,
            bodyColor: th.tooltipBody,
            padding: 9,
            displayColors: false,
            callbacks: { label: ctx => formatVal(ctx.parsed.y) }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: th.muted, font: { size: 10.5 }, maxRotation: 40, autoSkip: true, maxTicksLimit: 10 }
          },
          y: {
            beginAtZero: !!(opts.beginAtZero || isSingle),
            suggestedMin: sugMin,
            suggestedMax: sugMax,
            grid: { color: th.grid },
            ticks: {
              color: th.muted,
              font: { size: 10.5 },
              callback: v => opts.isPace ? fmtSwimPaceTick(v) : fmtChartNum(v, dec)
            }
          }
        }
      }
    });
  }

  function makeBarChart(canvasId, items, opts = {}) {
    destroyChart(canvasId);
    const cv = document.getElementById(canvasId);
    if (!cv) return;
    const th = getChartTheme();

    let list = (items || []).slice();
    if (opts.trimLeadingZeros && list.length > 4) {
      const firstPos = list.findIndex(x => Number(x.v || 0) > 0);
      if (firstPos > 0) list = list.slice(Math.max(0, firstPos));
    }

    const labels = list.map(x => x.label || (opts.rawLabel ? x.d : fmtDateDM(x.d)));
    const vals = list.map(x => Number(x.v || 0));
    const dec = opts.decimals !== undefined ? opts.decimals : 1;
    const unit = opts.unit ? ' ' + opts.unit : '';
    const color = opts.color || th.ink;
    const refLines = (opts.refLines || []).filter(r => r && r.y !== null && r.y !== undefined && !isNaN(Number(r.y)));

    setChartSingleHint(canvasId, !vals.some(v => v > 0) ? 'Noch keine Daten im Zeitraum.' : '');

    const allY = [...vals, ...refLines.map(r => Number(r.y)), 0];
    const sugMax = Math.max(...allY) * 1.24 || 1;

    CHARTS[canvasId] = new Chart(cv, {
      type: 'bar',
      plugins: [refLinesPlugin],
      data: {
        labels,
        datasets: [{
          data: vals,
          backgroundColor: color,
          borderRadius: 6,
          maxBarThickness: 38
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 8, right: 6 } },
        plugins: {
          legend: { display: false },
          refLines,
          tooltip: {
            backgroundColor: th.tooltipBg,
            titleColor: th.tooltipTitle,
            bodyColor: th.tooltipBody,
            padding: 9,
            displayColors: false,
            callbacks: { label: ctx => fmtChartNum(ctx.parsed.y, dec) + unit }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: th.muted, font: { size: 10.5 }, maxRotation: 40, autoSkip: true, maxTicksLimit: 12 }
          },
          y: {
            beginAtZero: true,
            suggestedMax: sugMax,
            grid: { color: th.grid },
            ticks: {
              color: th.muted,
              font: { size: 10.5 },
              precision: dec === 0 ? 0 : undefined,
              callback: v => fmtChartNum(v, dec)
            }
          }
        }
      }
    });
  }

  function makeDualLineChart(canvasId, labels, seriesA, seriesB, opts = {}) {
    destroyChart(canvasId);
    const cv = document.getElementById(canvasId);
    if (!cv) return;
    const th = getChartTheme();

    const dec = opts.decimals !== undefined ? opts.decimals : 0;
    const unit = opts.unit ? ' ' + opts.unit : '';
    const refLines = (opts.refLines || []).filter(r => r && r.y !== null && r.y !== undefined && !isNaN(Number(r.y)));
    const allY = [...(seriesA.data || []), ...(seriesB.data || []), ...refLines.map(r => Number(r.y))].filter(v => v !== null && v !== undefined && !isNaN(Number(v)));
    const minY = allY.length ? Math.min(...allY) : 0;
    const maxY = allY.length ? Math.max(...allY) : 100;
    const minPad = maxY <= 10 ? 0.25 : 6;
    const pad = opts.pad !== undefined ? opts.pad : Math.max((maxY - minY) * 0.18, minPad);
    const ptRad = labels.length > 20 ? 2.2 : 3.2;

    setChartSingleHint(canvasId, labels.length === 1 ? 'Trendlinie ab 2 Messungen' : '');

    CHARTS[canvasId] = new Chart(cv, {
      type: 'line',
      plugins: [refLinesPlugin],
      data: {
        labels,
        datasets: [
          {
            label: seriesA.label,
            data: seriesA.data,
            borderColor: seriesA.color || th.ink,
            backgroundColor: seriesA.fill || 'transparent',
            fill: !!seriesA.fill,
            borderWidth: 2.3,
            tension: 0.32,
            pointRadius: ptRad,
            pointHoverRadius: 5,
            pointBackgroundColor: th.pointBg,
            pointBorderColor: seriesA.color || th.ink,
            pointBorderWidth: 2
          },
          {
            label: seriesB.label,
            data: seriesB.data,
            borderColor: seriesB.color || th.green,
            backgroundColor: seriesB.fill || 'transparent',
            fill: !!seriesB.fill,
            borderWidth: 2.3,
            tension: 0.32,
            pointRadius: ptRad,
            pointHoverRadius: 5,
            pointBackgroundColor: th.pointBg,
            pointBorderColor: seriesB.color || th.green,
            pointBorderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 6, right: 6 } },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: { boxWidth: 12, boxHeight: 12, color: th.legendText, font: { size: 11, weight: '600' } }
          },
          refLines,
          tooltip: {
            backgroundColor: th.tooltipBg,
            titleColor: th.tooltipTitle,
            bodyColor: th.tooltipBody,
            padding: 9,
            callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtChartNum(ctx.parsed.y, dec, !!opts.fixed)}${unit}` }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: th.muted, font: { size: 10.5 }, maxRotation: 40, autoSkip: true, maxTicksLimit: 12 }
          },
          y: {
            beginAtZero: !!opts.beginAtZero,
            suggestedMin: opts.beginAtZero ? 0 : minY - pad,
            suggestedMax: maxY + pad,
            grid: { color: th.grid },
            ticks: {
              color: th.muted,
              font: { size: 10.5 },
              callback: v => fmtChartNum(v, dec)
            }
          }
        }
      }
    });
  }

  /* ==================== VERZERRUNGSFREIE INLINE-SPARKLINES (KPI-KACHELN, KÖRPER & BLUTWERTE) ==================== */
  function renderMiniSparklineSvg(points, opts = {}) {
    const clean = (points || []).filter(p => p && p.v !== null && p.v !== undefined && !isNaN(Number(p.v)));
    if (clean.length < 2) return '';
    const th = getChartTheme();

    const w = 100, h = 26, padX = 2.5, padY = 4;
    const vals = clean.map(p => Number(p.v));
    const hasTgt = opts.target !== null && opts.target !== undefined && !isNaN(Number(opts.target));
    const allY = hasTgt ? [...vals, Number(opts.target)] : vals;
    const minY = Math.min(...allY), maxY = Math.max(...allY);
    const span = (maxY - minY) || 1;
    const toX = idx => padX + (idx / (vals.length - 1)) * (w - padX * 2);
    const toY = v => padY + (1 - (v - minY) / span) * (h - padY * 2);

    const stroke = statusColorForTheme(opts.status);
    const polyPts = vals.map((v, i) => `${toX(i).toFixed(2)},${toY(v).toFixed(2)}`).join(' ');
    const lastXPct = toX(vals.length - 1).toFixed(2);
    const lastYPx = toY(vals[vals.length - 1]).toFixed(1);

    let tgtLine = '';
    if (hasTgt) {
      const ty = toY(Number(opts.target)).toFixed(2);
      tgtLine = `<line x1="${padX}" y1="${ty}" x2="${w - padX}" y2="${ty}" stroke="${th.muted}" stroke-width="1" stroke-dasharray="3,3" opacity="0.6" vector-effect="non-scaling-stroke"/>`;
    }

    const tagHtml = opts.label ? `<span class="card-spark-tag">${opts.label}</span>` : '';
    return `<div class="card-spark-wrap">
      <div class="card-spark-stage">
        <svg class="card-spark-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
          ${tgtLine}
          <polyline fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${polyPts}"/>
        </svg>
        <span class="card-spark-dot" style="left:${lastXPct}%;top:${lastYPx}px;background:${stroke};"></span>
      </div>
      ${tagHtml}
    </div>`;
  }

  function renderDualBpSparklineSvg(points, label) {
    const clean = (points || []).filter(p => p && Number(p.sys) > 0 && Number(p.dia) > 0);
    if (clean.length < 2) return '';
    const th = getChartTheme();

    const w = 100, h = 26, padX = 2.5, padY = 4;
    const sysArr = clean.map(p => Number(p.sys));
    const diaArr = clean.map(p => Number(p.dia));
    const minY = Math.min(...diaArr, 68), maxY = Math.max(...sysArr, 132);
    const span = (maxY - minY) || 1;
    const toX = idx => padX + (idx / (clean.length - 1)) * (w - padX * 2);
    const toY = v => padY + (1 - (v - minY) / span) * (h - padY * 2);

    const sysPts = sysArr.map((v, i) => `${toX(i).toFixed(2)},${toY(v).toFixed(2)}`).join(' ');
    const diaPts = diaArr.map((v, i) => `${toX(i).toFixed(2)},${toY(v).toFixed(2)}`).join(' ');
    const lastXPct = toX(clean.length - 1).toFixed(2);
    const sysLastY = toY(sysArr[sysArr.length - 1]).toFixed(1);
    const diaLastY = toY(diaArr[diaArr.length - 1]).toFixed(1);

    return `<div class="card-spark-wrap">
      <div class="card-spark-stage">
        <svg class="card-spark-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
          <polyline fill="none" stroke="${th.amber}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${sysPts}"/>
          <polyline fill="none" stroke="${th.muted}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${diaPts}"/>
        </svg>
        <span class="card-spark-dot" style="left:${lastXPct}%;top:${sysLastY}px;background:${th.amber};"></span>
        <span class="card-spark-dot" style="left:${lastXPct}%;top:${diaLastY}px;background:${th.muted};"></span>
      </div>
      ${label ? `<span class="card-spark-tag">${label}</span>` : ''}
    </div>`;
  }

  function renderBloodSparklineSvg(series, einheit, status) {
    const clean = (series || []).filter(p => p && p.v !== null && p.v !== undefined && !isNaN(Number(p.v)));
    if (clean.length < 2) return '';
    const th = getChartTheme();

    const showAll3 = clean.length === 3;
    const w = showAll3 ? 176 : 156;
    const h = 26, padX = 6, padY = 5;
    const vals = clean.map(p => Number(p.v));
    const minY = Math.min(...vals), maxY = Math.max(...vals);
    const span = (maxY - minY) || 1;
    const toX = idx => padX + (idx / (vals.length - 1)) * (w - padX * 2);
    const toY = v => padY + (1 - (v - minY) / span) * (h - padY * 2);

    const stLow = String(status || '').toLowerCase();
    const stroke = stLow.includes('norm') ? th.green : (stLow.includes('erh') || stLow.includes('hoch') ? th.red : th.amber);
    const polyPts = vals.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
    const dots = clean.map((p, i) => `<circle cx="${toX(i).toFixed(1)}" cy="${toY(Number(p.v)).toFixed(1)}" r="2.6" fill="${i === clean.length - 1 ? stroke : th.pointBg}" stroke="${stroke}" stroke-width="1.5"><title>${fmtDateMY(p.d)}: ${fmtChartNum(p.v, 2)}</title></circle>`).join('');

    const titleAll = clean.map(p => `${fmtDateMY(p.d)}: ${fmtChartNum(p.v, 2)}`).join(' → ');
    let labelsHtml = '';
    if (showAll3) {
      labelsHtml = clean.map((p, idx) => {
        const align = idx === 0 ? 'left' : (idx === 1 ? 'center' : 'right');
        return `<span style="text-align:${align};white-space:nowrap;">${fmtDateMY(p.d)}: ${fmtChartNum(p.v, 2)}</span>`;
      }).join('');
    } else {
      const first = clean[0], last = clean[clean.length - 1];
      labelsHtml = `<span>${fmtDateMY(first.d)}: ${fmtChartNum(first.v, 2)}</span><span>${fmtDateMY(last.d)}: ${fmtChartNum(last.v, 2)}</span>`;
    }

    return `<div class="blood-spark-box" title="${titleAll}">
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <polyline fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${polyPts}"/>
        ${dots}
      </svg>
      <div class="blood-spark-labels" style="width:${w}px;max-width:${w}px;">${labelsHtml}</div>
    </div>`;
  }

  /* ==================== TAB 3: TRAINING & DISZIPLIN-DIAGRAMME ==================== */
  function renderTrainCharts() {
    if (!STATE || !STATE.analytics) return;
    if (CURRENT_SPORT_SUBTAB !== 'Gesamt') {
      const stat = STATE.analytics.sportStats?.[CURRENT_SPORT_SUBTAB];
      if (stat) renderSportDetailCharts(CURRENT_SPORT_SUBTAB, stat);
      return;
    }

    const th = getChartTheme();
    const a = STATE.analytics;
    const tgt = a.chartTargets || {};
    const prog = a.progression12w || [];

    const sysArr = a.acwrTrend28d || [];
    const legArr = a.acwrLegTrend28d || [];
    const acwrLimit = tgt.acwr || 1.3;

    if (legArr.length > 0) {
      const acwrDates = Array.from(new Set([...sysArr.map(p => p.d), ...legArr.map(p => p.d)])).sort();
      const sysMap = Object.fromEntries(sysArr.map(p => [p.d, Number(p.v)]));
      const legMap = Object.fromEntries(legArr.map(p => [p.d, Number(p.v)]));
      makeDualLineChart(
        'chartAcwrTrend',
        acwrDates.map(fmtDateDM),
        { label: 'System-ACWR (Gesamt)', data: acwrDates.map(d => sysMap[d] ?? null), color: th.red, fill: th.redFill },
        { label: 'Bein-/Stoß-ACWR', data: acwrDates.map(d => legMap[d] ?? null), color: th.ink },
        {
          decimals: 2,
          fixed: true,
          beginAtZero: true,
          pad: 0.25,
          refLines: [{ y: acwrLimit, label: `Limit ${fmtChartNum(acwrLimit, 2, true)}`, color: th.amber }]
        }
      );
    } else {
      makeLineOrSingleBarChart('chartAcwrTrend', sysArr, {
        color: th.red,
        fill: th.redFill,
        decimals: 2,
        fixed: true,
        beginAtZero: true,
        refLines: [{ y: acwrLimit, label: `Limit ${fmtChartNum(acwrLimit, 2, true)}`, color: th.amber }]
      });
    }

    makeBarChart('chartProgLoad', prog.map(w => ({ label: w.label, v: w.load })), {
      color: th.ink,
      decimals: 0
    });

    makeBarChart('chartProgHours', prog.map(w => ({ label: w.label, v: w.hours })), {
      color: th.green,
      decimals: 1,
      unit: 'Std'
    });

    const daysTgt = tgt.activeDays || 4;
    makeBarChart('chartProgDays', prog.map(w => ({ label: w.label, v: w.activeDays })), {
      color: th.accent,
      decimals: 0,
      unit: 'Tage',
      refLines: [{ y: daysTgt, label: `Ziel ${daysTgt} T`, color: th.green }]
    });
  }

  function getSportMetricStatusColor(stat, needle, fallbackColor) {
    const m = (stat?.metrics || []).find(x => String(x.label || '').toLowerCase().includes(needle));
    return (m && m.status && m.status !== 'neutral') ? statusColorForTheme(m.status) : fallbackColor;
  }

  function renderSportDetailCharts(sportKey, stat) {
    if (!stat || !STATE) return;
    const th = getChartTheme();
    const tgt = STATE.analytics.chartTargets || {};

    const showCard = (n, visible, title, infoKey) => {
      const card = document.getElementById('sdChartCard' + n);
      const tEl = document.getElementById('sdChart' + n + 'Title');
      if (card) card.style.display = visible ? 'block' : 'none';
      if (tEl && title) {
        tEl.innerHTML = `<span class="title-left">${title}${infoKey ? ` <span class="info-icon" data-info="${infoKey}">i</span>` : ''}</span>`;
      }
      if (!visible) destroyChart('chartSport' + n);
    };

    const s = stat.series || [];

    if (sportKey === 'Laufen') {
      const rt = stat.runTargets || STATE.analytics.runTargets || {};
      const cadMid = rt.cadMid || tgt.runCadence || 158;
      const cadMin = rt.cadMin || tgt.runCadenceMin || (cadMid - 5);
      const cadMax = rt.cadMax || tgt.runCadenceMax || (cadMid + 7);
      const paceTag = (rt.paceStr || tgt.runPaceStr) ? ` @ ${rt.paceStr || tgt.runPaceStr}` : '';

      showCard(1, true, `Schrittfrequenz / Kadenz (spm · Ziel ${cadMin}–${cadMax}${paceTag})`, 'runCadence');
      makeLineOrSingleBarChart('chartSport1', s.filter(x => x.cadence > 0).map(x => ({ d: x.datum, v: x.cadence })), {
        color: th.ink, fill: th.inkFill, singleBarColor: getSportMetricStatusColor(stat, 'kadenz', th.ink), decimals: 0, unit: 'spm',
        refLines: [{ y: cadMid, label: `Ziel ${cadMid} spm`, color: th.green }]
      });

      const gctMax = rt.gctMax || tgt.runGct || 280;
      showCard(2, true, `Bodenkontaktzeit (ms · Ziel ≤ ${gctMax}${paceTag})`, 'runGct');
      makeLineOrSingleBarChart('chartSport2', s.filter(x => x.gct > 0).map(x => ({ d: x.datum, v: x.gct })), {
        color: th.amber, fill: th.amberFill, singleBarColor: getSportMetricStatusColor(stat, 'bodenkontakt', th.amber), decimals: 0, unit: 'ms',
        refLines: [{ y: gctMax, label: `Ziel ≤ ${gctMax} ms`, color: th.green }]
      });

      const effTgt = tgt.runEff || 0.95;
      const effLbl = fmtChartNum(effTgt, 2, true);
      showCard(3, true, `Aerobe Effizienz (m/min je bpm · Ziel ≥ ${effLbl})`, 'runEff');
      makeLineOrSingleBarChart('chartSport3', s.filter(x => x.eff > 0).map(x => ({ d: x.datum, v: x.eff })), {
        color: th.green, fill: th.greenFill, singleBarColor: getSportMetricStatusColor(stat, 'effizienz', th.green), decimals: 2, fixed: true, unit: 'm/bpm',
        refLines: [{ y: effTgt, label: `Ziel ${effLbl}`, color: th.green }]
      });

      const z2 = stat.z2Max || tgt.runHr || 154;
      showCard(4, true, `Ø Herzfrequenz (bpm · Z2 ≤ ${z2})`, 'runHr');
      makeLineOrSingleBarChart('chartSport4', s.filter(x => x.avgHr > 0).map(x => ({ d: x.datum, v: x.avgHr })), {
        color: th.accent, fill: th.accentFill, singleBarColor: getSportMetricStatusColor(stat, 'herzfrequenz', th.green), decimals: 0, unit: 'bpm',
        refLines: [{ y: z2, label: `Z2 ≤ ${z2}`, color: th.green }]
      });

      showCard(5, true, 'Lauf-Kilometer pro KW', 'runWeeklyKm');
      makeBarChart('chartSport5', stat.weeklyKm12w || [], { color: th.ink, decimals: 1, unit: 'km', trimLeadingZeros: true });

      showCard(6, true, 'Lauf-Höhenmeter pro KW', 'runWeeklyElev');
      makeBarChart('chartSport6', stat.weeklyElev12w || [], { color: th.amber, decimals: 0, unit: 'HM', trimLeadingZeros: true });
    }
    else if (sportKey === 'Radfahren') {
      const pwrTgt = tgt.bikePower || 150;
      showCard(1, true, `Leistung (Watt · GA1-Ziel ≥ ${pwrTgt} W)`, 'bikePower');
      makeLineOrSingleBarChart('chartSport1', s.filter(x => x.power > 0).map(x => ({ d: x.datum, v: x.power })), {
        color: th.ink, fill: th.inkFill, singleBarColor: getSportMetricStatusColor(stat, 'leistung', th.ink), decimals: 0, unit: 'W',
        refLines: [{ y: pwrTgt, label: `Ziel ${pwrTgt} W`, color: th.green }]
      });

      const cadTgt = tgt.bikeCadence || 88;
      showCard(2, true, `Trittfrequenz (rpm · Ziel ${cadTgt})`, 'bikeCadence');
      makeLineOrSingleBarChart('chartSport2', s.filter(x => x.cadence > 0).map(x => ({ d: x.datum, v: x.cadence })), {
        color: th.green, fill: th.greenFill, singleBarColor: getSportMetricStatusColor(stat, 'trittfrequenz', th.green), decimals: 0, unit: 'rpm',
        refLines: [{ y: cadTgt, label: `Ziel ${cadTgt} rpm`, color: th.green }]
      });

      const z2 = stat.z2Max || tgt.bikeHr || 148;
      showCard(3, true, `Herzfrequenz (bpm · Z2 ≤ ${z2})`, 'bikeHr');
      makeLineOrSingleBarChart('chartSport3', s.filter(x => x.avgHr > 0).map(x => ({ d: x.datum, v: x.avgHr })), {
        color: th.amber, fill: th.amberFill, singleBarColor: getSportMetricStatusColor(stat, 'herzfrequenz', th.green), decimals: 0, unit: 'bpm',
        refLines: [{ y: z2, label: `Z2 ≤ ${z2}`, color: th.green }]
      });

      showCard(4, true, 'Distanz pro Einheit (km · 28 Tage)', 'bikeDist');
      makeLineOrSingleBarChart('chartSport4', s.filter(x => x.distKm > 0).map(x => ({ d: x.datum, v: x.distKm })), {
        color: th.accent, fill: th.accentFill, decimals: 1, unit: 'km'
      });

      showCard(5, true, 'Rad-Kilometer pro KW (Garmin + Peloton)', 'bikeWeeklyKm');
      makeBarChart('chartSport5', stat.weeklyKm12w || [], { color: th.ink, decimals: 1, unit: 'km', trimLeadingZeros: true });

      showCard(6, false);
    }
    else if (sportKey === 'Schwimmen') {
      showCard(1, true, 'Schwimm-Distanz pro Einheit (Meter · 28 Tage)', 'swimDist');
      makeBarChart('chartSport1', s.map(x => ({ d: x.datum, v: x.meters })), { color: th.ink, decimals: 0, unit: 'm' });

      const swPaceTgt = tgt.swimPace100 || 2.75;
      const swPaceLbl = fmtSwimPaceTick(swPaceTgt);
      showCard(2, true, `Pace pro 100 m (Min · Ziel ≤ ${swPaceLbl})`, 'swimPace');
      makeLineOrSingleBarChart('chartSport2', s.filter(x => x.pace100 > 0).map(x => ({ d: x.datum, v: x.pace100 })), {
        color: th.green, fill: th.greenFill,
        singleBarColor: getSportMetricStatusColor(stat, 'pace', th.red),
        isPace: true,
        refLines: [{ y: swPaceTgt, label: `Ziel ${swPaceLbl}`, color: th.green }]
      });

      const z2 = stat.z2Max || tgt.swimHr || 143;
      showCard(3, true, `Herzfrequenz (bpm · Ziel ≤ ${z2})`, 'swimHr');
      makeLineOrSingleBarChart('chartSport3', s.filter(x => x.avgHr > 0).map(x => ({ d: x.datum, v: x.avgHr })), {
        color: th.amber, fill: th.amberFill,
        singleBarColor: getSportMetricStatusColor(stat, 'herzfrequenz', th.green),
        decimals: 0, unit: 'bpm',
        refLines: [{ y: z2, label: `Ziel ≤ ${z2}`, color: th.green }]
      });

      showCard(4, true, 'Schwimm-Meter pro KW', 'swimWeeklyM');
      makeBarChart('chartSport4', stat.weeklyMeters12w || [], { color: th.accent, decimals: 0, unit: 'm', trimLeadingZeros: true });

      showCard(5, false);
      showCard(6, false);
    }
    else if (sportKey === 'Krafttraining') {
      const strDurTgt = tgt.strengthDur || 45;
      showCard(1, true, `Krafttraining Dauer (Min · Ziel ${strDurTgt} Min)`, 'strengthDur');
      makeBarChart('chartSport1', s.map(x => ({ d: x.datum, v: x.durMin })), {
        color: th.ink, decimals: 0, unit: 'Min',
        refLines: [{ y: strDurTgt, label: `Ziel ${strDurTgt} Min`, color: th.green }]
      });

      showCard(2, true, 'Herzfrequenz (bpm · 28 Tage)', 'strengthHr');
      makeLineOrSingleBarChart('chartSport2', s.filter(x => x.avgHr > 0).map(x => ({ d: x.datum, v: x.avgHr })), {
        color: th.accent, fill: th.accentFill, singleBarColor: getSportMetricStatusColor(stat, 'herzfrequenz', th.green), decimals: 0, unit: 'bpm'
      });

      showCard(3, false);
      showCard(4, false);
      showCard(5, false);
      showCard(6, false);
    }

    if (typeof bindInfoIcons === 'function') bindInfoIcons();
  }

  /* ==================== TAB 4: 3 EINZELN AUFKLAPPBARE KÖRPER-DIAGRAMM-KARTEN ==================== */
  function toggleBioSection(key) {
    if (!Object.prototype.hasOwnProperty.call(BIO_SECTIONS_OPEN, key)) return;
    BIO_SECTIONS_OPEN[key] = !BIO_SECTIONS_OPEN[key];
    renderBioCharts();
  }

  function setAllBioSections(openBool) {
    BIO_SECTIONS_OPEN.oura = !!openBool;
    BIO_SECTIONS_OPEN.body = !!openBool;
    BIO_SECTIONS_OPEN.bpm  = !!openBool;
    renderBioCharts();
  }

  function renderBioCharts() {
    if (!STATE || !STATE.analytics?.bodyData) return;
    const th = getChartTheme();
    const s = STATE.analytics.bodyData.series || {};
    const tgt = STATE.analytics.chartTargets || {};

    ['oura', 'body', 'bpm'].forEach(key => {
      const open = !!BIO_SECTIONS_OPEN[key];
      const bodyEl = document.getElementById('bioChartBody_' + key);
      const btnEl = document.getElementById('bioToggleBtn_' + key);
      if (bodyEl) bodyEl.style.display = open ? 'block' : 'none';
      if (btnEl) btnEl.textContent = open ? 'Schließen ▲' : 'Anzeigen ▼';
    });

    if (BIO_SECTIONS_OPEN.oura) {
      const readyTgt = tgt.ouraReadiness || 75;
      makeLineOrSingleBarChart('chartOuraReadiness', s.ouraReadiness || [], {
        color: th.ink, fill: th.inkFill, decimals: 0,
        refLines: [{ y: readyTgt, label: `Ziel ${readyTgt}`, color: th.green }]
      });
      const sleepTgt = tgt.ouraSleep || 7.5;
      makeLineOrSingleBarChart('chartOuraSleep', s.ouraSleep || [], {
        color: th.accent, fill: th.accentFill, decimals: 1, unit: 'h',
        refLines: [{ y: sleepTgt, label: `Ziel ${fmtChartNum(sleepTgt, 1)} h`, color: th.green }]
      });

      const phaseDates = Array.from(new Set([...(s.ouraDeep || []).map(p => p.d), ...(s.ouraRem || []).map(p => p.d)])).sort();
      const deepMap = Object.fromEntries((s.ouraDeep || []).map(p => [p.d, p.v]));
      const remMap  = Object.fromEntries((s.ouraRem || []).map(p => [p.d, p.v]));
      makeDualLineChart(
        'chartOuraPhases',
        phaseDates.map(fmtDateDM),
        { label: 'Tiefschlaf (Min)', data: phaseDates.map(d => deepMap[d] ?? null), color: th.ink },
        { label: 'REM-Schlaf (Min)', data: phaseDates.map(d => remMap[d] ?? null), color: th.green },
        { decimals: 0, unit: 'Min', beginAtZero: true, refLines: [{ y: 90, label: 'Ziel 90 Min', color: th.green }] }
      );

      makeLineOrSingleBarChart('chartOuraHrv', s.ouraHrv || [], {
        color: th.green, fill: th.greenFill, decimals: 0, unit: 'ms',
        refLines: tgt.ouraHrv ? [{ y: tgt.ouraHrv, label: `Basis ${tgt.ouraHrv} ms`, color: th.green }] : []
      });
      const rhrTgt = tgt.ouraRhr || 54;
      makeLineOrSingleBarChart('chartOuraRhr', s.ouraRhr || [], {
        color: th.amber, fill: th.amberFill, decimals: 0, unit: 'bpm',
        refLines: [{ y: rhrTgt, label: `Basis ${rhrTgt} bpm`, color: th.green }]
      });
      makeLineOrSingleBarChart('chartOuraTemp', s.ouraTemp || [], {
        color: th.amber, fill: th.amberFill, decimals: 2, unit: '°C',
        refLines: [
          { y: 0.5, label: 'Warnung +0,5 °C', color: th.red },
          { y: 0, label: 'Basis 0 °C', color: th.muted }
        ]
      });
    } else {
      ['chartOuraReadiness','chartOuraSleep','chartOuraPhases','chartOuraHrv','chartOuraRhr','chartOuraTemp'].forEach(destroyChart);
    }

    if (BIO_SECTIONS_OPEN.body) {
      const wTgt = tgt.weight || 80;
      makeLineOrSingleBarChart('chartWeight', s.weight || [], {
        color: th.ink, fill: th.inkFill, decimals: 1, unit: 'kg',
        refLines: [{ y: wTgt, label: `Ziel ${fmtChartNum(wTgt, 1)} kg`, color: th.green }]
      });
      makeLineOrSingleBarChart('chartMuscle', s.musclePct || [], {
        color: th.green, fill: th.greenFill, decimals: 1, unit: '%',
        refLines: [{ y: 75, label: 'Ziel ≥ 75 %', color: th.green }]
      });
      const kfaTgt = tgt.kfa || 16;
      makeLineOrSingleBarChart('chartKfa', s.kfa || [], {
        color: th.amber, fill: th.amberFill, decimals: 1, unit: '%',
        refLines: [{ y: kfaTgt, label: `Ziel ${kfaTgt} %`, color: th.green }]
      });
      makeLineOrSingleBarChart('chartFatMass', s.fatMass || [], {
        color: th.accent, fill: th.accentFill, decimals: 1, unit: 'kg'
      });
      makeLineOrSingleBarChart('chartFfmi', s.ffmi || [], {
        color: th.ink, fill: th.inkFill, decimals: 1,
        refLines: [{ y: 19.5, label: 'Basis 19,5', color: th.green }]
      });
      const viscTgt = tgt.visceral || 5;
      makeLineOrSingleBarChart('chartVisceral', s.visceral || [], {
        color: th.accent, fill: th.accentFill, decimals: 1,
        refLines: [{ y: viscTgt, label: `Optimal ≤ ${viscTgt}`, color: th.green }]
      });
      const pwvTgt = tgt.pwv || 6.5;
      makeLineOrSingleBarChart('chartPwv', s.pwv || [], {
        color: th.ink, fill: th.inkFill, decimals: 2, unit: 'm/s',
        refLines: [{ y: pwvTgt, label: `Optimal ≤ ${fmtChartNum(pwvTgt, 1)}`, color: th.green }]
      });
      const nerveTgt = tgt.nerve || 70;
      makeLineOrSingleBarChart('chartNerve', s.nerve || [], {
        color: th.green, fill: th.greenFill, decimals: 0,
        refLines: [{ y: nerveTgt, label: `Optimal ≥ ${nerveTgt}`, color: th.green }]
      });
    } else {
      ['chartWeight','chartMuscle','chartKfa','chartFatMass','chartFfmi','chartVisceral','chartPwv','chartNerve'].forEach(destroyChart);
    }

    if (BIO_SECTIONS_OPEN.bpm) {
      const bp = s.bp || [];
      const bpSysTgt = tgt.bpSys || 125;
      const bpDiaTgt = tgt.bpDia || 80;
      makeDualLineChart(
        'chartBp',
        bp.map(p => fmtDateDM(p.d)),
        { label: 'Systole Ø (mmHg)', data: bp.map(p => p.sys), color: th.amber },
        { label: 'Diastole Ø (mmHg)', data: bp.map(p => p.dia), color: th.accent },
        {
          decimals: 0, unit: 'mmHg',
          refLines: [
            { y: bpSysTgt, label: `Ziel Sys ${bpSysTgt}`, color: th.amber },
            { y: bpDiaTgt, label: `Ziel Dia ${bpDiaTgt}`, color: th.green }
          ]
        }
      );
      makeLineOrSingleBarChart('chartBpPulse', s.bpPulse || [], {
        color: th.ink, fill: th.inkFill, decimals: 0, unit: 'bpm'
      });
    } else {
      ['chartBp','chartBpPulse'].forEach(destroyChart);
    }

    if (typeof bindInfoIcons === 'function') bindInfoIcons();
  }

  /* ==================== TAB 5: WETTKAMPF-GPX-HÖHENPROFILE ==================== */
  function renderRaceCharts() {
    if (!STATE || !STATE.analytics?.races) return;
    const th = getChartTheme();
    const races = STATE.analytics.races;

    races.forEach((r, idx) => {
      const canvasId = 'chartRaceGpx_' + idx;
      destroyChart(canvasId);
      const g = r.mainGpx;
      const cv = document.getElementById(canvasId);
      if (!g || !cv) return;

      let pts = [];
      try {
        const rawJson = g.Profil_JSON || g.Profile_JSON || g.Hoehenprofil_JSON || '[]';
        const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
        if (Array.isArray(parsed)) {
          pts = parsed.map(p => ({
            km: Number(p.km ?? p.dist ?? p.d ?? p.x ?? 0),
            ele: Number(p.ele ?? p.elev ?? p.alt ?? p.h ?? p.y ?? 0)
          })).filter(p => !isNaN(p.km) && !isNaN(p.ele));
        }
      } catch (e) {}

      if (!pts.length) return;

      const kmArr = pts.map(p => p.km);
      const eleArr = pts.map(p => p.ele);

      CHARTS[canvasId] = new Chart(cv, {
        type: 'line',
        data: {
          labels: kmArr.map(k => `${fmtChartNum(k, 1)} km`),
          datasets: [{
            label: 'Höhe (m)',
            data: eleArr,
            borderColor: th.ink,
            backgroundColor: th.accentFill,
            borderWidth: 2,
            fill: true,
            tension: 0.25,
            pointRadius: 0,
            pointHoverRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          layout: { padding: { top: 8, right: 6 } },
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: th.tooltipBg,
              titleColor: th.tooltipTitle,
              bodyColor: th.tooltipBody,
              padding: 9,
              displayColors: false,
              callbacks: {
                title: items => items.length ? `Kilometer ${fmtChartNum(kmArr[items[0].dataIndex], 1)} km` : '',
                label: ctx => `Höhe: ${Math.round(ctx.parsed.y)} m ü. NN`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: th.muted,
                font: { size: 10.5 },
                maxTicksLimit: 10,
                autoSkip: true,
                maxRotation: 0,
                callback: function(value, index) {
                  const km = kmArr[index];
                  return km !== undefined ? `${Math.round(km)} km` : '';
                }
              }
            },
            y: {
              grid: { color: th.grid },
              ticks: {
                color: th.muted,
                font: { size: 10.5 },
                callback: v => `${Math.round(v)} m`
              }
            }
          }
        }
      });
    });
  }

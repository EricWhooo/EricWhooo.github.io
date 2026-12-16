(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const data = window.NAVLWM_DATA;
  const config = window.NAVLWM_CONFIG;
  const asset = (name) => window.NAVLWM_ASSETS?.[name] || `assets/${name}`;

  // Keep unpublished resources visibly unavailable; a URL enables the same button later.
  for (const name of ['code', 'arxiv']) {
    const link = $(`#${name}-link`), resource = config[name];
    if (resource.url) {
      link.href = resource.url;
      link.target = '_blank'; link.rel = 'noopener';
      link.removeAttribute('tabindex'); link.removeAttribute('aria-disabled');
      link.classList.remove('disabled'); $('.resource-status', link).hidden = true;
    }
  }
  if (config.bibtex) {
    $('#bibtex').textContent = config.bibtex;
    $('#copy-citation').disabled = false;
  }
  $('#copy-citation').addEventListener('click', async () => {
    if (!config.bibtex) return;
    try {
      await navigator.clipboard.writeText(config.bibtex);
      $('#copy-citation').textContent = 'Copied';
      $('#copy-status').textContent = 'Citation copied to clipboard.';
      setTimeout(() => { $('#copy-citation').textContent = 'Copy citation'; }, 1800);
    } catch (_) { $('#copy-status').textContent = 'Select the citation text to copy it.'; }
  });

  const videos = [$('#video-0'), $('#video-1')];
  const canvas = $('#trajectory-map'), ctx = canvas.getContext('2d');
  const slider = $('#replay-slider'), playButton = $('#play-replay');
  let caseKey = 'progress', currentCase = data.cases.progress, step = 0;
  let playing = false, preview = true, mapImage = new Image(), frameHandle = 0, switchToken = 0;
  const copy = {
    progress: {
      title: $('#demo-title').textContent,
      description: $('#demo-description').textContent,
      takeaway: $('#demo-takeaway').innerHTML
    },
    feasibility: {
      title: 'Making progress without getting stuck',
      description: 'A promising route may still contain blocked actions. Predicting collision risk helps the agent avoid repeated attempts to move through an obstacle.',
      takeaway: '<strong>Adding collision risk reduces blocked actions from 49 to 1.</strong> The agent arrives in 44 actions. Distance alone runs out of actions.'
    }
  };

  function star(x, y, radius = 9) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 ? radius * .43 : radius;
      const p = [x + Math.cos(a) * r, y + Math.sin(a) * r];
      k ? ctx.lineTo(...p) : ctx.moveTo(...p);
    }
    ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#20282b'; ctx.stroke();
  }

  function drawMap() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !mapImage.complete || !mapImage.naturalWidth) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const rw = Math.round(w * ratio), rh = Math.round(h * ratio);
    if (canvas.width !== rw || canvas.height !== rh) { canvas.width = rw; canvas.height = rh; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w / mapImage.naturalWidth, h / mapImage.naturalHeight);
    const mw = mapImage.naturalWidth * scale, mh = mapImage.naturalHeight * scale;
    const left = (w - mw) / 2, top = (h - mh) / 2;
    ctx.drawImage(mapImage, left, top, mw, mh);
    const point = p => [left + p[0] * mw, top + p[1] * mh];
    for (const track of currentCase.tracks) {
      const index = Math.min(step, track.steps), positions = track.position.slice(0, index + 1);
      if (positions.length > 1) {
        ctx.beginPath(); positions.forEach((p, i) => i ? ctx.lineTo(...point(p)) : ctx.moveTo(...point(p)));
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = track.color; ctx.lineWidth = 3; ctx.stroke();
      }
      if (caseKey === 'feasibility') {
        for (const j of track.blocked) {
          if (j >= index) break;
          const [x, y] = point(track.position[j + 1]);
          ctx.beginPath(); ctx.arc(x, y, 3.7, 0, Math.PI * 2); ctx.fillStyle = '#ed4b4b'; ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = .8; ctx.stroke();
        }
      }
      const [x, y] = point(track.position[index]);
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = track.color; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    const [sx, sy] = point(currentCase.tracks[0].position[0]);
    ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#1e282a'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
    star(...point(currentCase.goalPosition));
  }

  function updateReadings() {
    slider.value = step;
    $('#step-label').textContent = `${step} / ${currentCase.maxStep}`;
    currentCase.tracks.forEach((track, i) => {
      const camera = $(`#camera-${i}`), k = Math.min(step, track.steps);
      $('.distance-value', camera).textContent = track.distance[k].toFixed(2);
      const complete = k === track.steps;
      $('.arrival-tag', camera).hidden = !(complete && track.success);
      $('.trajectory-status', camera).textContent = complete
        ? track.success ? `Arrived at step ${track.steps}` : `Budget exhausted · ${track.steps} actions`
        : `Step ${k}`;
    });
    drawMap();
  }

  function setPlaybackUI() {
    const replay = preview || step >= currentCase.maxStep;
    $('span', playButton).textContent = playing ? 'Pause' : replay ? 'Replay' : 'Play';
    playButton.setAttribute('aria-label', playing ? 'Pause navigation replay' : replay ? 'Replay from the start' : 'Play navigation replay');
    $('.play-icon', playButton).innerHTML = playing
      ? '<path d="M5 3h4v14H5zm6 0h4v14h-4z"/>'
      : '<path d="m6 3 11 7-11 7z"/>';
  }

  function pause() {
    playing = false; videos.forEach(v => v.pause());
    cancelAnimationFrame(frameHandle); setPlaybackUI();
  }

  function seek(target, isPreview = false) {
    preview = isPreview;
    step = Math.max(0, Math.min(currentCase.maxStep, Math.round(target)));
    for (const v of videos) {
      v.currentTime = step / data.fps;
    }
    updateReadings();
    setPlaybackUI();
  }

  function tick() {
    if (!playing) return;
    const next = Math.min(currentCase.maxStep, Math.floor(videos[0].currentTime * data.fps + .001));
    if (next !== step) { step = next; updateReadings(); }
    if (Math.abs(videos[1].currentTime - videos[0].currentTime) > .16 && videos[1].readyState >= 2) {
      videos[1].currentTime = videos[0].currentTime;
    }
    if (videos[0].ended || videos[0].currentTime >= currentCase.maxStep / data.fps + .12) {
      pause(); seek(currentCase.maxStep); return;
    }
    frameHandle = requestAnimationFrame(tick);
  }

  async function play() {
    if (preview || step >= currentCase.maxStep) seek(0);
    $('#video-error').hidden = true;
    try {
      const token = switchToken;
      const results = await Promise.allSettled(videos.map(v => v.play()));
      if (token !== switchToken) return;
      if (results.some(r => r.status === 'rejected')) throw new Error('Playback unavailable');
      playing = true; setPlaybackUI(); cancelAnimationFrame(frameHandle); tick();
    } catch (_) {
      pause(); $('#video-error').hidden = false;
      $('#video-error').textContent = 'Video could not start. Try Play again, or open this page in Chrome, Edge, or Safari.';
    }
  }

  function selectCase(key) {
    pause(); switchToken++; caseKey = key; currentCase = data.cases[key]; step = 0;
    $$('.tabs [role=tab]').forEach(tab => {
      const active = tab.dataset.case === key; tab.setAttribute('aria-selected', active); tab.tabIndex = active ? 0 : -1;
    });
    $('#demo-panel').setAttribute('aria-labelledby', `${key}-tab`);
    $('#demo-title').textContent = copy[key].title;
    $('#demo-description').textContent = copy[key].description;
    $('#demo-takeaway').innerHTML = copy[key].takeaway;
    $('#episode-name').textContent = `Gibson · ${currentCase.scene}`;
    $('#replay-goal').src = asset(currentCase.goal);
    $('#blocked-legend').hidden = key !== 'feasibility';
    $('#video-error').hidden = true;
    slider.max = currentCase.maxStep;
    mapImage = new Image(); mapImage.onload = drawMap; mapImage.src = asset(currentCase.map);
    currentCase.tracks.forEach((track, i) => {
      const camera = $(`#camera-${i}`), v = videos[i];
      $('.method-name', camera).textContent = track.name;
      $('.method-line', camera).style.background = track.color;
      v.poster = asset(track.poster); v.src = asset(track.video);
      v.setAttribute('aria-label', `${track.name} first-person navigation replay`);
      v.load(); v.playbackRate = Number($('#playback-speed').value);
    });
    // Both comparisons open at the successful agent's arrival, before a full replay.
    seek(currentCase.tracks[1].steps, true);
  }

  playButton.addEventListener('click', () => playing ? pause() : play());
  $('#restart-replay').addEventListener('click', () => { pause(); seek(0); });
  slider.addEventListener('input', () => { pause(); seek(Number(slider.value)); });
  $('#playback-speed').addEventListener('change', e => videos.forEach(v => { v.playbackRate = Number(e.target.value); }));
  $$('.tabs [role=tab]').forEach((tab, index, tabs) => {
    tab.addEventListener('click', () => selectCase(tab.dataset.case));
    tab.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectCase(tabs[next].dataset.case); tabs[next].focus();
    });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  if ('ResizeObserver' in window) new ResizeObserver(drawMap).observe(canvas);
  else window.addEventListener('resize', drawMap);
  selectCase('progress');

  // Full-scene / locally observed comparison, using the paper's existing visibility polygons.
  const overlay = $('#visibility-overlay');
  const xy = p => `${(p[0] * 1000).toFixed(1)},${(p[1] * 1000).toFixed(1)}`;
  const vis = data.visibility;
  const [cx, cy] = vis.current.map(v => v * 1000), [gx, gy] = vis.goal.map(v => v * 1000);
  const starPoints = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 21;
    return `${gx + Math.cos(a) * r},${gy + Math.sin(a) * r}`;
  }).join(' ');
  overlay.innerHTML = `<polyline points="${vis.history.map(xy).join(' ')}" fill="none" stroke="#527887" stroke-width="6" stroke-linecap="round"/>
    <polyline id="view-polygon" points="${vis.polygon.map(xy).join(' ')}" fill="none" stroke="#678e9b" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="9" fill="#222b2d" stroke="#fff" stroke-width="3"/>
    <polygon points="${starPoints}" fill="white" stroke="#222b2d" stroke-width="3"/>`;
  function setVisibility(value) {
    const v = Number(value);
    $('#visibility-range').value = v;
    $('#partial-layer').style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    $('#visibility-divider').style.left = `${Math.max(2, Math.min(98, v))}%`;
    $('#view-polygon').style.opacity = Math.min(1, v / 50);
    $('#view-label').textContent = v <= 5 ? 'Outside the Maze' : v >= 95 ? 'Inside the Maze' : 'Local visibility · full scene';
    $$('[data-visibility]').forEach(b => { const selected = Number(b.dataset.visibility) === v; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', selected); });
  }
  $('#visibility-range').addEventListener('input', e => setVisibility(e.target.value));
  $$('[data-visibility]').forEach(b => b.addEventListener('click', () => setVisibility(b.dataset.visibility)));
  setVisibility(64);

})();

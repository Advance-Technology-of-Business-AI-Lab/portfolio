'use strict';
(() => {
  const ui = JSON.parse(document.getElementById('site-locale')?.textContent || '{}');
  const themeSelect = document.getElementById('theme-select');
  if (themeSelect) {
    themeSelect.value = document.documentElement.dataset.theme || 'google';
    themeSelect.addEventListener('change', () => {
      const theme = themeSelect.value === 'academic' ? 'academic' : 'google';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('landscape-theme', theme); } catch {}
    });
  }
  const language = document.getElementById('language-select');
  language?.addEventListener('change', () => { const u = new URL(language.value, location.href); u.searchParams.set('v', ui.version); u.hash = location.hash; location.href = u.href; });
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const printButton = document.getElementById('print-resume');
  printButton?.addEventListener('click', () => window.print());
  if (!chapters.length) return;
  document.body.classList.add('enhanced');
  const ids = chapters.map(c => c.id);
  const titles = [...document.querySelectorAll('[data-nav]')].map(a => a.children[1].childNodes[0].textContent.trim());
  const views = ['stack', 'mechanism', 'practice', 'evidence'];
  const rememberedViews = new Map();
  const galleryStates = new Map();
  const menu = document.querySelector('.mobile-menu');
  const sidebar = document.getElementById('chapter-sidebar');
  let index = 0;
  const aliases = {'maas':'backend','systems':'cloud','inference':'infra','edge':'health','wearable':'health','intro':'overview','engineering':'backend','domain-atlas':'overview','system-view':'overview','dimensions':'cloud','domain-wearable':'health','domain-inference':'infra','domain-agent':'agent','domain-gslb':'cloud'};
  const legacy = {'full':'overview','ai-infra':'infra','inference':'infra','agent':'agent','cuda-cann':'infra','wearable':'health','backend':'backend'};
  function readHash() {
    let value;
    try { value = decodeURIComponent(location.hash.slice(1)); } catch { value = ''; }
    if (value.startsWith('/profile/')) return {id: legacy[value.slice(9)] || 'overview', view: 'stack'};
    const [raw, view, diagram, step] = value.split('/');
    const id = aliases[raw] || raw;
    return {id: ids.includes(id) ? id : 'overview', view: views.includes(view) ? view : undefined, diagram, reading: /^[1-3]$/.test(step) ? Number(step)-1 : undefined};
  }
  function writeLocation(id, view, push=false) {
    const state = galleryStates.get(id)?.state();
    const detailed = state && (view === 'mechanism' || id === 'overview');
    const hash = '#' + id + (detailed ? `/${view}/${state.diagram}/${state.reading+1}` : view !== 'stack' ? '/' + view : '');
    window.history[push ? 'pushState' : 'replaceState'](null,'',hash);
  }
  function closeMenu() { sidebar.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  function viewFor(chapter, view, focus = false) {
    const tabs = [...chapter.querySelectorAll('[data-view]')];
    if (!tabs.length) return;
    const selected = views.includes(view) ? view : 'stack';
    rememberedViews.set(chapter.id, selected);
    tabs.forEach(tab => {
      const on = tab.dataset.view === selected;
      tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    chapter.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== selected; });
  }
  function go(id, {view, diagram, reading, history = true, focus = false, scroll = true} = {}) {
    const next = ids.indexOf(id);
    if (next < 0) return;
    index = next;
    chapters.forEach((chapter, i) => { chapter.hidden = i !== index; });
    const current = chapters[index];
    const selectedView = view || rememberedViews.get(id) || 'stack';
    viewFor(current, selectedView);
    if (diagram) galleryStates.get(id)?.restore(diagram, reading ?? 0);
    document.querySelectorAll('[data-nav]').forEach(a => {
      if (a.dataset.nav === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.getElementById('chapter-counter').textContent = `${String(index + 1).padStart(2, '0')} / ${String(ids.length).padStart(2, '0')}`;
    document.getElementById('toolbar-title').textContent = titles[index];
    const position = document.getElementById('chapter-position');
    position.replaceChildren(document.createTextNode(titles[index] + ' '));
    const span = document.createElement('span'); span.textContent = `/ ${String(index + 1).padStart(2, '0')} — ${String(ids.length).padStart(2, '0')}`; position.append(span);
    document.getElementById('previous-chapter').disabled = index === 0;
    document.getElementById('next-chapter').disabled = index === ids.length - 1;
    if (history) writeLocation(id, selectedView, true);
    closeMenu();
    if (scroll) window.scrollTo({top: 0, behavior: 'instant'});
    if (focus) document.getElementById('main').focus({preventScroll:true});
    document.title = `${titles[index]} · Friedrich von Blücher`;
  }
  document.querySelectorAll('[data-nav],[data-goto]').forEach(a => a.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); go(a.dataset.nav || a.dataset.goto, {focus:true});
  }));
  chapters.forEach(chapter => {
    viewFor(chapter, 'stack');
    chapter.querySelectorAll('[data-view]').forEach(tab => {
      tab.addEventListener('click', () => {
        viewFor(chapter, tab.dataset.view);
        writeLocation(chapter.id, tab.dataset.view);
      });
      tab.addEventListener('keydown', event => {
        const n = views.indexOf(tab.dataset.view);
        const next = event.key === 'ArrowRight' ? (n + 1) % views.length : event.key === 'ArrowLeft' ? (n + views.length - 1) % views.length : event.key === 'Home' ? 0 : event.key === 'End' ? views.length - 1 : -1;
        if (next < 0) return;
        event.preventDefault(); event.stopPropagation();
        viewFor(chapter, views[next], true);
        writeLocation(chapter.id, views[next]);
      });
    });
    let step = 0;
    const steps = [...chapter.querySelectorAll('[data-step]')];
    function showStep(value) {
      step = value;
      steps.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.step) === step)));
      chapter.querySelectorAll('[data-step-note]').forEach(note => { note.hidden = Number(note.dataset.stepNote) !== step; });
      chapter.querySelectorAll('.graph-node').forEach(node => node.classList.toggle('active', Number(node.dataset.node) === step));
      const next = chapter.querySelector('.next-step'); if (next) next.textContent = step === steps.length - 1 ? ui.again : ui.nextstep;
    }
    steps.forEach(button => button.addEventListener('click', () => showStep(Number(button.dataset.step))));
    chapter.querySelector('.next-step')?.addEventListener('click', () => showStep((step + 1) % steps.length));
    if (steps.length) showStep(0);
  });
  // Galleries are scoped independently; every view is static and printable without JS.
  document.querySelectorAll('[data-diagram-gallery]').forEach(gallery => {
    const picks = [...gallery.querySelectorAll('[data-diagram]')];
    const panels = [...gallery.querySelectorAll('[data-diagram-panel]')];
    let selected = 0;
    function showDiagram(value, focus = false, sync = true) {
      selected = Math.max(0, Math.min(panels.length - 1, value));
      picks.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
      panels.forEach((panel, i) => { panel.hidden = i !== selected; });
      gallery.querySelector('.atlas-position').value = `${String(selected + 1).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`;
      gallery.querySelector('[data-diagram-prev]').disabled = selected === 0;
      gallery.querySelector('[data-diagram-next]').disabled = selected === panels.length - 1;
      if (focus) picks[selected].focus({preventScroll:true});
      if (sync) writeLocation(gallery.closest('[data-chapter]').id, gallery.closest('[data-chapter]').id === 'overview' ? 'stack' : 'mechanism');
    }
    picks.forEach((button,i) => {
      button.addEventListener('click', () => showDiagram(i));
      button.addEventListener('keydown', event => {
        const next = event.key === 'ArrowRight' ? (i + 1) % picks.length : event.key === 'ArrowLeft' ? (i + picks.length - 1) % picks.length : event.key === 'Home' ? 0 : event.key === 'End' ? picks.length - 1 : -1;
        if (next < 0) return;
        event.preventDefault(); event.stopPropagation(); showDiagram(next, true);
      });
    });
    gallery.querySelector('[data-diagram-prev]').addEventListener('click', () => showDiagram(selected - 1));
    gallery.querySelector('[data-diagram-next]').addEventListener('click', () => showDiagram(selected + 1));
    const readers = new Map();
    panels.forEach(panel => {
      function reading(step, sync = true) {
        panel.dataset.reading = step;
        if (sync) writeLocation(gallery.closest('[data-chapter]').id, gallery.closest('[data-chapter]').id === 'overview' ? 'stack' : 'mechanism');
        panel.querySelectorAll('[data-reading-step]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.readingStep) === step)));
        panel.querySelectorAll('[data-reading-note]').forEach(note => { note.hidden = Number(note.dataset.readingNote) !== step; });
        panel.querySelectorAll('[data-reading]').forEach(node => node.classList.toggle('reading-active', Number(node.dataset.reading) === step));
      }
      panel.querySelectorAll('[data-reading-step]').forEach(button => button.addEventListener('click', () => reading(Number(button.dataset.readingStep))));
      panel.querySelector('.atlas-reset').addEventListener('click', () => reading(0));
      readers.set(panel.dataset.diagramPanel, reading);
      reading(0, false);
    });
    galleryStates.set(gallery.dataset.diagramGallery, {
      state: () => ({diagram: panels[selected].dataset.diagramPanel, reading: Number(panels[selected].dataset.reading || 0)}),
      restore: (code, step) => {
        const n = panels.findIndex(p => p.dataset.diagramPanel === code);
        if (n >= 0) { showDiagram(n, false, false); readers.get(code)(step, false); }
      }
    });
    showDiagram(0, false, false);
  });
  document.getElementById('previous-chapter').addEventListener('click', () => { if (index > 0) go(ids[index - 1], {focus:true}); });
  document.getElementById('next-chapter').addEventListener('click', () => { if (index < ids.length - 1) go(ids[index + 1], {focus:true}); });
  menu.addEventListener('click', () => { const open = sidebar.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('click', event => { if (!sidebar.contains(event.target) && !menu.contains(event.target)) closeMenu(); });
  sidebar.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); menu.focus(); } });
  function present(value = !document.body.classList.contains('presenting')) {
    document.body.classList.toggle('presenting', value);
    const button = document.getElementById('present-toggle'); button.setAttribute('aria-pressed', String(value)); button.textContent = value ? ui.exitpresent : ui.present;
  }
  document.getElementById('present-toggle').addEventListener('click', () => present());
  const full = document.getElementById('fullscreen-toggle');
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
    catch { full.textContent = ui.unavailable; }
  }
  if (!document.fullscreenEnabled) full.hidden = true;
  full.addEventListener('click', fullscreen);
  document.addEventListener('fullscreenchange', () => { const on = Boolean(document.fullscreenElement); full.setAttribute('aria-pressed', String(on)); full.textContent = on ? ui.exitfull : ui.fullscreen; });
  const dialogs = [...document.querySelectorAll('dialog')];
  dialogs.forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target !== dialog) return; const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); });
  });
  document.getElementById('help-toggle').addEventListener('click', () => document.getElementById('help-dialog').showModal());
  document.querySelectorAll('.zoom-figure').forEach(button => button.addEventListener('click', () => {
    const source = button.closest('figure').querySelector('svg.atlas-desktop');
    const copy = source.cloneNode(true);
    const replacements = new Map();
    copy.querySelectorAll('[id]').forEach(node => { const old = node.id; replacements.set(old, old + '-zoom'); node.id = old + '-zoom'; });
    copy.querySelectorAll('*').forEach(node => { for (const attr of [...node.attributes]) { let value = attr.value; replacements.forEach((to, from) => { value = value.replaceAll(`url(#${from})`, `url(#${to})`); }); if (value !== attr.value) node.setAttribute(attr.name, value); } });
    for (const name of ['aria-labelledby','aria-describedby']) if (copy.hasAttribute(name)) copy.setAttribute(name, copy.getAttribute(name).split(' ').map(id => replacements.get(id) || id).join(' '));
    document.getElementById('figure-content').replaceChildren(copy);
    document.getElementById('figure-title').textContent = source.querySelector('title').textContent;
    copy.style.width='100%'; copy.style.minWidth='0';
    document.getElementById('figure-scale').value='100'; document.getElementById('figure-scale-value').value='100%';
    document.getElementById('figure-dialog').showModal();
  }));
  document.addEventListener('keydown', event => {
    if (dialogs.some(d => d.open)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target.closest('input,textarea,select,[contenteditable="true"],[role="tablist"],.atlas-picker,.reading-controls')) return;
    if (event.key === 'ArrowRight' && index < ids.length - 1) { event.preventDefault(); go(ids[index + 1], {focus:true}); }
    else if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); go(ids[index - 1], {focus:true}); }
    else if (event.key.toLowerCase() === 'p') { event.preventDefault(); present(); }
    else if (event.key.toLowerCase() === 'f') { event.preventDefault(); fullscreen(); }
    else if (event.key === 'Escape') { present(false); closeMenu(); }
  });
  function updateCapacity() {
    if (!document.getElementById('context-range')) return;
    const context = Number(document.getElementById('context-range').value);
    const batch = Number(document.getElementById('batch-range').value);
    const gib = 2 * 32 * 8 * 128 * context * 2 * batch / 1024 ** 3;
    document.getElementById('context-value').value = context.toLocaleString('en-US');
    document.getElementById('batch-value').value = batch;
    document.getElementById('kv-result').value = gib.toFixed(2);
  }
  document.getElementById('context-range')?.addEventListener('input', updateCapacity);
  document.getElementById('batch-range')?.addEventListener('input', updateCapacity);
  updateCapacity();
  document.querySelectorAll('[data-open-view]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); go(link.closest('[data-chapter]').id,{view:link.dataset.openView,focus:true});
  }));
  const scale=document.getElementById('figure-scale');
  function rescale() {
    const svg=document.querySelector('#figure-content svg');
    if(svg)svg.style.width=scale.value+'%';
    document.getElementById('figure-scale-value').value=scale.value+'%';
  }
  scale.addEventListener('input',rescale);
  document.getElementById('figure-fit').addEventListener('click',()=>{scale.value='100';rescale();document.getElementById('figure-content').scrollTo(0,0);});
  document.getElementById('check-update').addEventListener('click',async()=>{
    const button=document.getElementById('check-update'),status=document.getElementById('update-status'),link=document.getElementById('load-update');
    button.disabled=true;status.textContent=ui.checking;link.hidden=true;
    try {
      const response=await fetch('version.json?_='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw Error('update unavailable');
      const data=await response.json();
      if(typeof data.version!=='string'||!/^r[0-9]+-[A-Za-z0-9]+$/.test(data.version))throw Error('invalid version');
      if(data.version===ui.version)status.textContent=ui.current;
      else {const u=new URL(location.href);u.searchParams.set('v',data.version);link.href=u.href;link.hidden=false;status.textContent=ui.loadnew;}
    } catch {status.textContent=ui.updatefailed;}
    finally {button.disabled=false;}
  });
  window.addEventListener('hashchange', () => { const hash = readHash(); go(hash.id, {view:hash.view, diagram:hash.diagram, reading:hash.reading, history:false}); });
  const initial = readHash(); go(initial.id, {view:initial.view, diagram:initial.diagram, reading:initial.reading, history:false, scroll:false});
})();

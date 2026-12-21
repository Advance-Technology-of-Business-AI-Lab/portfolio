const profileSections = {
 full: 'intro', 'ai-infra': 'engineering', agent: 'engineering',
 inference: 'research', 'cuda-cann': 'research',
 wearable: 'research', backend: 'engineering'
};
let section;
if (location.hash.startsWith('#/profile/')) {
 section = profileSections[location.hash.split('/')[2]] || 'intro';
} else if (['#work', '#capabilities', '#atlas'].includes(location.hash)) {
 section = 'engineering';
}
if (section) {
 const target = document.getElementById(section);
 if (target) {
  history.replaceState(null, '', '#' + section);
  requestAnimationFrame(() => target.scrollIntoView());
 }
}
for (const link of document.querySelectorAll('.navigation a[href^="#"]')) {
 link.addEventListener('click', () => {
  for (const item of document.querySelectorAll('.navigation a')) {
   item.removeAttribute('aria-current');
  }
  link.setAttribute('aria-current', 'location');
 });
}
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

const diagramDialog = document.querySelector('.diagram-dialog');
if (diagramDialog && typeof diagramDialog.showModal === 'function') {
 let returnFocus;
 for (const button of document.querySelectorAll('[data-zoom]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
   const figure = button.closest('figure');
   const diagram = figure?.querySelector('svg');
   if (!diagram) return;
   returnFocus = button;
   diagramDialog.querySelector('h2').textContent = figure.querySelector('strong').textContent;
   diagramDialog.querySelector('.diagram-dialog-content').replaceChildren(diagram.cloneNode(true));
   diagramDialog.showModal();
  });
 }
 diagramDialog.querySelector('[data-close-diagram]').addEventListener('click', () => diagramDialog.close());
 diagramDialog.addEventListener('click', event => {
  if (event.target !== diagramDialog) return;
  const box = diagramDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) diagramDialog.close();
 });
 diagramDialog.addEventListener('close', () => returnFocus?.focus({preventScroll: true}));
}

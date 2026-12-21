const previousSections = {
 full: 'capabilities', 'ai-infra': 'cap-ai', agent: 'cap-ai',
 inference: 'cap-models', 'cuda-cann': 'cap-models',
 wearable: 'cap-wearable', backend: 'cap-systems'
};
let destination;
if (location.hash.startsWith('#/profile/')) {
 destination = previousSections[location.hash.split('/')[2]] || 'capabilities';
} else if (location.hash.startsWith('#project/')) {
 destination = 'project-' + location.hash.split('/')[1];
} else if (location.hash === '#atlas') {
 destination = 'capabilities';
}
if (destination) {
 const target = document.getElementById(destination);
 if (target) {
  if (target instanceof HTMLDetailsElement) target.open = true;
  const notes = target.querySelector('.case-notes');
  if (notes) notes.open = true;
  history.replaceState(null, '', '#' + destination);
  requestAnimationFrame(() => target.scrollIntoView());
 }
}
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

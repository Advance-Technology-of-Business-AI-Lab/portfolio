const dialogs = document.querySelectorAll('dialog');
let returnFocus;

for (const link of document.querySelectorAll('[data-case]')) {
  link.addEventListener('click', event => {
    const dialog = document.getElementById(link.dataset.case);
    if (!dialog || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    returnFocus = link;
    dialog.showModal();
  });
}

for (const dialog of dialogs) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });
  dialog.addEventListener('close', () => returnFocus?.focus({preventScroll: true}));
}

for (const link of document.querySelectorAll('[data-open-section]')) {
  link.addEventListener('click', () => {
    const section = document.getElementById(link.dataset.openSection);
    if (section instanceof HTMLDetailsElement) section.open = true;
  });
}

const previousProfiles = {
  full: 'capabilities',
  'ai-infra': 'cap-ai',
  agent: 'cap-ai',
  inference: 'cap-models',
  'cuda-cann': 'cap-models',
  wearable: 'cap-wearable',
  backend: 'cap-systems'
};
if (location.hash.startsWith('#/profile/')) {
  const profile = location.hash.split('/')[2];
  const id = previousProfiles[profile] || 'capabilities';
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) target.open = true;
  history.replaceState(null, '', '#' + id);
  requestAnimationFrame(() => target?.scrollIntoView());
}

document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

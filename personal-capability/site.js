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

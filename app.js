/* Load the existing app code, then make both VIP offer buttons open the matching demo form. */
const core = document.createElement('script');
core.src = 'https://raw.githubusercontent.com/malangobenhana365-rgb/RDC-MAISON-ET-APPART-RAPIDE/c1ce06a1c9a0d6b5070d4b6cf73e8cea3f7d7942/app.js';
core.async = false;
core.onerror = () => console.error('Impossible de charger le script principal RDC Maison.');
document.head.appendChild(core);

document.addEventListener('click', event => {
  const button = event.target.closest('[data-plan]');
  if (!button) return;

  const plan = button.dataset.plan;
  if (!['real-estate', 'hotel'].includes(plan)) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.assign(`vip-payment-demo.html?plan=${encodeURIComponent(plan)}`);
}, true);

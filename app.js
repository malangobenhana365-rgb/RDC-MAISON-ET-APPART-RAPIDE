/* Keep the existing app behavior from its pinned source, then connect both VIP offers to the safe payment-form demo. */
const core = document.createElement('script');
core.src = 'https://raw.githubusercontent.com/malangobenhana365-rgb/RDC-MAISON-ET-APPART-RAPIDE/7a8cfecd81a46046ce0d5ad4fe03ec8afc68433a/app.js';
core.async = false;
core.onerror = () => console.error('Impossible de charger le script principal RDC Maison.');
document.head.appendChild(core);

document.addEventListener('click', event => {
  const offer = event.target.closest('[data-plan]');
  if (!offer) return;

  const plan = offer.dataset.plan;
  if (!['real-estate', 'hotel'].includes(plan)) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.href = `vip-payment-demo.html?plan=${encodeURIComponent(plan)}`;
}, true);

const STORAGE_KEY = 'nia-rdc-listings-v1';
const FAVORITES_KEY = 'nia-rdc-favorites-v1';
const categories = [
  { name: 'Toutes', icon: '✦' }, { name: 'Immobilier', icon: '⌂' },
  { name: 'Véhicules', icon: '↗' }, { name: 'Électronique', icon: '▣' },
  { name: 'Services', icon: '✳' }, { name: 'Maison & jardin', icon: '⌘' },
  { name: 'Mode', icon: '◇' }, { name: 'Autre', icon: '＋' }
];
const samples = [
  {id:'sample-1',title:'Appartement moderne avec terrasse',category:'Immobilier',kind:'À louer',price:850,currency:'USD',province:'Kinshasa',city:'Kinshasa',commune:'Gombe',district:'Centre-ville',description:'Bel appartement lumineux et spacieux, idéalement situé à Gombe. Deux chambres, balcon et parking sécurisé.',image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',vip:true,verified:true,owner:'Agence Immo Kin',phone:'+243 810 000 001'},
  {id:'sample-2',title:'Toyota RAV4 — très bon état',category:'Véhicules',kind:'À vendre',price:12800,currency:'USD',province:'Kinshasa',city:'Kinshasa',commune:'Ngaliema',district:'Ma Campagne',description:'SUV bien entretenu, climatisation fonctionnelle, papiers en ordre. Visite sur rendez-vous.',image:'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',vip:false,verified:true,owner:'Patrick M.',phone:'+243 810 000 002'},
  {id:'sample-3',title:'iPhone 13 Pro, 256 Go',category:'Électronique',kind:'À vendre',price:590,currency:'USD',province:'Kinshasa',city:'Kinshasa',commune:'Lingwala',district:'Socimat',description:'Téléphone en excellent état, batterie en bon état, vendu avec sa boîte et son câble.',image:'https://images.unsplash.com/photo-1632633173522-5cbce5c8f061?auto=format&fit=crop&w=900&q=80',vip:false,verified:false,owner:'Chris K.',phone:'+243 810 000 003'},
  {id:'sample-4',title:'Studio meublé — quartier calme',category:'Immobilier',kind:'À louer',price:320,currency:'USD',province:'Kinshasa',city:'Kinshasa',commune:'Lemba',district:'Righini',description:'Studio meublé avec eau et électricité. Proche des commerces et transports. Disponible immédiatement.',image:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',vip:false,verified:true,owner:'Maman Béa',phone:'+243 810 000 004'},
  {id:'sample-5',title:'Canapé d’angle en tissu',category:'Maison & jardin',kind:'À vendre',price:280,currency:'USD',province:'Haut-Katanga',city:'Lubumbashi',commune:'Lubumbashi',district:'Golf',description:'Canapé confortable, très peu utilisé. Livraison possible dans Lubumbashi.',image:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',vip:false,verified:false,owner:'Nadine',phone:'+243 810 000 005'},
  {id:'sample-6',title:'Séjour au bord du lac',category:'Services',kind:'Service',price:75,currency:'USD',province:'Sud-Kivu',city:'Goma',commune:'Goma',district:'Bord du lac',description:'Chambre d’hôtes accueillante, petit-déjeuner inclus. Une belle escapade vous attend.',image:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',vip:true,verified:true,owner:'Lac Kivu Lodge',phone:'+243 810 000 006'},
  {id:'sample-7',title:'Cours particuliers de français',category:'Services',kind:'Service',price:12,currency:'USD',province:'Nord-Kivu',city:'Goma',commune:'Goma',district:'Les Volcans',description:'Enseignante expérimentée propose des cours de français à domicile ou en ligne.',image:'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',vip:false,verified:false,owner:'Grâce N.',phone:'+243 810 000 007'},
  {id:'sample-8',title:'Terrain résidentiel à vendre',category:'Immobilier',kind:'À vendre',price:22000,currency:'USD',province:'Lualaba',city:'Kolwezi',commune:'Dilala',district:'Manika',description:'Parcelle bien située dans un quartier en pleine expansion. Documents disponibles pour consultation.',image:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',vip:false,verified:true,owner:'Banza Immobilier',phone:'+243 810 000 008'}
];
let listings = load(STORAGE_KEY, samples);
let favorites = load(FAVORITES_KEY, []);
let activeCategory = 'Toutes';
let activeView = 'accueil';
let profileTab = 'annonces';
let searchTerm = '';
let locationTerm = '';
let toastTimer;
function load(key, fallback) { try { const data = JSON.parse(localStorage.getItem(key)); return data ?? fallback; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { showToast('Stockage indisponible sur cet appareil.'); } }
function escapeHTML(value='') { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function formatPrice(price, currency) { const number = Number(price); return `${new Intl.NumberFormat('fr-FR').format(Number.isFinite(number) ? number : 0)} ${currency === 'FC' ? 'FC' : '$'}`; }
function locationOf(item) { return [item.district, item.city || item.province].filter(Boolean).join(', ') || 'RDC'; }
function matches(item) {
  const query = searchTerm.toLocaleLowerCase('fr');
  const text = [item.title,item.description,item.category,item.kind,item.province,item.city,item.commune,item.district].join(' ').toLocaleLowerCase('fr');
  const loc = locationTerm.toLocaleLowerCase('fr');
  const fullLoc = [item.province,item.city,item.commune,item.district].join(' ').toLocaleLowerCase('fr');
  return (!query || text.includes(query)) && (!loc || fullLoc.includes(loc)) && (activeCategory === 'Toutes' || item.category === activeCategory);
}
function visibleListings() { return listings.filter(matches).sort((a,b) => Number(Boolean(b.vip))-Number(Boolean(a.vip))); }
function card(item) {
  const image = item.image || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80';
  const isFav = favorites.includes(item.id);
  return `<article class="listing-card" data-open="${escapeHTML(item.id)}"><div class="listing-photo"><img src="${escapeHTML(image)}" alt="${escapeHTML(item.title)}" loading="lazy"><div class="listing-badges">${item.vip?'<span class="badge vip">✦ VIP</span>':''}${item.verified?'<span class="badge verified">✓ Vérifiée</span>':''}</div><button class="favorite-button ${isFav?'active':''}" data-favorite="${escapeHTML(item.id)}" aria-label="${isFav?'Retirer des':'Ajouter aux'} favoris">${isFav?'♥':'♡'}</button></div><div class="listing-info"><h3>${escapeHTML(item.title)}</h3><div class="listing-price">${formatPrice(item.price,item.currency)}</div><div class="listing-meta"><span>⌖</span>${escapeHTML(locationOf(item))}</div></div></article>`;
}
function renderGrid(target, list, emptyTarget) {
  const container = document.getElementById(target);
  if (!container) return;
  container.innerHTML = list.map(card).join('');
  if (emptyTarget) document.getElementById(emptyTarget)?.classList.toggle('hidden', list.length > 0);
}
function renderHome() {
  const items = visibleListings();
  renderGrid('listing-grid', items.slice(0,8), 'empty-state');
  document.getElementById('listing-count').textContent = items.length ? `(${items.length})` : '';
  document.getElementById('listing-heading').firstChild.textContent = searchTerm || locationTerm || activeCategory !== 'Toutes' ? 'Résultats de recherche ' : 'Annonces à découvrir ';
}
function renderBrowse() {
  const cats = document.getElementById('browse-categories');
  cats.innerHTML = categories.map(item=>`<button class="browse-category ${activeCategory===item.name?'selected':''}" data-category="${escapeHTML(item.name)}"><span>${item.icon}</span>${escapeHTML(item.name)}</button>`).join('');
  const items=visibleListings(); renderGrid('browse-grid',items,'empty-state');
  document.getElementById('browse-heading').textContent=activeCategory==='Toutes'?'Toutes les annonces':activeCategory;
  document.getElementById('browse-count').textContent=`${items.length} annonce${items.length===1?'':'s'}`;
}
function renderProfile() {
  document.getElementById('my-count').textContent=listings.filter(x=>x.ownerId==='local-user').length;
  document.getElementById('fav-count').textContent=favorites.length;
  let items=[];
  if(profileTab==='annonces') items=listings.filter(x=>x.ownerId==='local-user');
  if(profileTab==='favoris') items=listings.filter(x=>favorites.includes(x.id));
  renderGrid('profile-grid',items);
  if(profileTab==='messages') document.getElementById('profile-grid').innerHTML='<div class="empty-state"><span>✉</span><h3>Votre messagerie vous attend</h3><p>La messagerie sera disponible après la configuration du service de compte.</p></div>';
  if(profileTab==='annonces'&&!items.length) document.getElementById('profile-grid').innerHTML='<div class="empty-state"><span>＋</span><h3>Pas encore d’annonce</h3><p>Publiez votre première annonce pour la retrouver ici.</p><button class="secondary-button" data-view="publier">Publier une annonce</button></div>';
  if(profileTab==='favoris'&&!items.length) document.getElementById('profile-grid').innerHTML='<div class="empty-state"><span>♡</span><h3>Vos favoris apparaîtront ici</h3><p>Enregistrez une annonce en touchant le cœur.</p></div>';
}
function renderAll() { renderHome(); renderBrowse(); renderProfile(); }
function showToast(message) { const toast=document.getElementById('toast'); toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2800); }
function setView(view) {
  activeView=view;
  document.querySelectorAll('.page').forEach(page=>page.classList.toggle('active',page.id===view));
  document.querySelectorAll('.nav-item').forEach(button=>button.classList.toggle('active',button.dataset.view===view));
  if(view==='parcourir') renderBrowse(); if(view==='profil') renderProfile();
  window.scrollTo({top:0,behavior:'smooth'});
  if(view==='accueil') history.replaceState(null,'','#accueil'); else history.replaceState(null,'',`#${view}`);
}
function openDetail(id) {
  const item=listings.find(x=>x.id===id); if(!item)return;
  const content=document.getElementById('detail-content');
  const contact=item.verified?`<button class="primary-button" data-contact="${escapeHTML(item.id)}">Contacter le vendeur</button>`:'<button class="primary-button" data-unverified>Contact indisponible</button>';
  content.innerHTML=`<img class="detail-photo" src="${escapeHTML(item.image||'')}" alt="${escapeHTML(item.title)}"><div class="detail-body"><div class="listing-badges">${item.vip?'<span class="badge vip">✦ VIP</span>':''}${item.verified?'<span class="badge verified">✓ Annonce vérifiée</span>':'<span class="badge">Non vérifiée</span>'}</div><h2>${escapeHTML(item.title)}</h2><div class="detail-price">${formatPrice(item.price,item.currency)}</div><div class="detail-location">⌖ ${escapeHTML([item.district,item.commune,item.city,item.province].filter(Boolean).join(', '))}</div><p style="margin-top:17px">${escapeHTML(item.description||'Aucune description renseignée.')}</p><p><strong>Catégorie :</strong> ${escapeHTML(item.category)} · ${escapeHTML(item.kind||'')}</p><div class="detail-actions">${contact}<button class="secondary-button" data-report="${escapeHTML(item.id)}">Signaler</button></div><p style="font-size:10px;margin:14px 0 0">La vérification ne constitue pas une garantie absolue.</p></div>`;
  document.getElementById('detail-dialog').showModal();
}
function showInfo(title, message, action='Compris') {
  const dialog=document.getElementById('info-dialog');
  document.getElementById('info-content').innerHTML=`<span class="eyebrow">NIA RDC</span><h2>${escapeHTML(title)}</h2><p>${escapeHTML(message)}</p><button class="primary-button" data-close-info>${escapeHTML(action)}</button>`;
  dialog.showModal();
}
document.addEventListener('click',event=>{
  const view=event.target.closest('[data-view]'); if(view){setView(view.dataset.view);return;}
  const category=event.target.closest('[data-category]'); if(category){activeCategory=category.dataset.category;document.querySelectorAll('.category-chip').forEach(x=>x.classList.toggle('selected',x.dataset.category===activeCategory));renderAll();return;}
  const fav=event.target.closest('[data-favorite]'); if(fav){event.stopPropagation();const id=fav.dataset.favorite;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save(FAVORITES_KEY,favorites);renderAll();return;}
  const open=event.target.closest('[data-open]'); if(open){openDetail(open.dataset.open);return;}
  const close=event.target.closest('.dialog-close');if(close){close.closest('dialog').close();return;}
  const contact=event.target.closest('[data-contact]');if(contact){const item=listings.find(x=>x.id===contact.dataset.contact);showInfo('Contacter le vendeur',`Cette annonce est marquée comme vérifiée. Le contact direct sera activé lorsque le backend sécurisé et les règles d’accès seront configurés. Téléphone enregistré : ${item?.phone||'non renseigné'}.`);return;}
  if(event.target.closest('[data-unverified]')){showToast('Le contact est réservé aux annonces vérifiées.');return;}
  if(event.target.closest('[data-report]')){showInfo('Signaler cette annonce','Votre signalement sera transmis pour examen. Dans ce prototype, aucun signalement n’est envoyé au serveur.');return;}
  if(event.target.closest('[data-close-info]')){document.getElementById('info-dialog').close();return;}
  const plan=event.target.closest('[data-plan]');if(plan){const message=plan.dataset.plan==='hotel'?'La gestion hôtelière (établissement, chambres, disponibilités et réservations) nécessite un compte hôtelier et un backend.':'Le paiement doit être confirmé par un prestataire compatible avant activation. Vous pourrez ensuite convertir une annonce existante en VIP.';showInfo(plan.dataset.plan==='hotel'?'VIP Hôtel':'VIP Immobilier',message,'Continuer');return;}
  const profile=event.target.closest('[data-profile-tab]');if(profile){profileTab=profile.dataset.profileTab;document.querySelectorAll('.profile-tab').forEach(x=>x.classList.toggle('active',x===profile));renderProfile();return;}
});
document.getElementById('search-form').addEventListener('submit',event=>{event.preventDefault();searchTerm=document.getElementById('search-input').value.trim();locationTerm=document.getElementById('location-input').value.trim();renderAll();setView('accueil');});
document.getElementById('header-search').addEventListener('click',()=>{setView('accueil');document.getElementById('search-input').focus();window.scrollTo({top:0,behavior:'smooth'});});
document.getElementById('clear-filters').addEventListener('click',()=>{searchTerm='';locationTerm='';activeCategory='Toutes';document.getElementById('search-input').value='';document.getElementById('location-input').value='';document.querySelectorAll('.category-chip').forEach(x=>x.classList.toggle('selected',x.dataset.category==='Toutes'));renderAll();});
document.getElementById('reset-search').addEventListener('click',()=>document.getElementById('clear-filters').click());
document.getElementById('publish-form').addEventListener('submit',event=>{
  event.preventDefault(); const form=event.currentTarget;const data=new FormData(form);const files=[...form.elements.photos.files];
  if(files.length>5){showToast('Choisissez au maximum 5 photos pour une annonce classique.');return;}
  const selected=files[0]; const finish=image=>{
    const item={id:`local-${Date.now()}`,title:data.get('title').trim(),category:data.get('category'),kind:data.get('kind'),price:Number(data.get('price')),currency:data.get('currency'),province:data.get('province').trim(),city:data.get('city').trim(),commune:data.get('commune').trim(),district:data.get('district').trim(),description:data.get('description').trim(),image,vip:false,verified:false,owner:'Mon compte',ownerId:'local-user',phone:data.get('phone').trim()};
    listings=[item,...listings];save(STORAGE_KEY,listings);form.reset();renderAll();setView('profil');profileTab='annonces';document.querySelectorAll('.profile-tab').forEach(x=>x.classList.toggle('active',x.dataset.profileTab==='annonces'));renderProfile();showToast('Annonce enregistrée sur cet appareil. Elle n’est pas encore vérifiée.');
  };
  if(selected){const reader=new FileReader();reader.onload=()=>finish(reader.result);reader.onerror=()=>showToast('Impossible de charger cette photo.');reader.readAsDataURL(selected);}else finish('https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80');
});
document.getElementById('login-button').addEventListener('click',()=>showInfo('Connexion NIA','La connexion Google, la vérification SMS et la synchronisation nécessitent un fournisseur d’identité et des services backend configurés.'));
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(document.getElementById(id)?.classList.contains('page'))setView(id);});
if(['accueil','parcourir','vip','publier','profil'].includes(location.hash.slice(1)))setView(location.hash.slice(1));else renderAll();

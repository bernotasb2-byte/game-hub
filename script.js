const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const search = document.getElementById('search');
const holder = document.getElementById('frame-holder');
const titleEl = document.getElementById('player-title');
const closeBtn = document.getElementById('close');
const fsBtn = document.getElementById('fullscreen');
const PLACEHOLDER = '<p class="placeholder">Click any game to play it here 👇</p>';

let games = [];
let activeId = null;

async function loadGames() {
  try {
    const res = await fetch('games.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    games = await res.json();
  } catch (err) {
    // Opened via file:// (fetch blocked) -> use the fallback copy
    games = window.GAMES_FALLBACK || [];
    console.warn('Using games-fallback.js because games.json could not be fetched.', err);
  }
  if (!games.length) {
    grid.innerHTML = '<p class="empty">No games yet.</p>';
    return;
  }
  render(games);
}

function render(list) {
  grid.innerHTML = '';
  empty.hidden = list.length > 0;
  list.forEach(game => {
    const card = document.createElement('div');
    card.className = 'card' + (game.id === activeId ? ' active' : '');
    card.innerHTML = `<div class="icon">${game.icon || '🎮'}</div><h3></h3><p></p>`;
    card.querySelector('h3').textContent = game.title;
    card.querySelector('p').textContent = game.description || '';
    card.addEventListener('click', () => openGame(game));
    grid.appendChild(card);
  });
}

function openGame(game) {
  activeId = game.id;
  titleEl.textContent = game.title;
  holder.innerHTML = game.iframe;
  closeBtn.hidden = fsBtn.hidden = false;
  render(games.filter(g => g.title.toLowerCase().includes(search.value.trim().toLowerCase())));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeGame() {
  activeId = null;
  titleEl.textContent = 'Pick a game below';
  holder.innerHTML = PLACEHOLDER;
  closeBtn.hidden = fsBtn.hidden = true;
  render(games);
}

search.addEventListener('input', () => {
  const q = search.value.trim().toLowerCase();
  render(games.filter(g => g.title.toLowerCase().includes(q)));
});
closeBtn.addEventListener('click', closeGame);
fsBtn.addEventListener('click', () => {
  const f = holder.querySelector('iframe');
  if (f && f.requestFullscreen) f.requestFullscreen();
});

loadGames();

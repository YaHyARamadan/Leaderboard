/* =============================================
   LEADERBOARD APP — app.js
   Persistent data via localStorage
============================================= */

// ── Avatar system ───────────────────────────────────────────────────────────
// Real photo avatars (from /avatars/) + emoji fallbacks
const PHOTO_AVATARS = [
  'avatars/avatar1.png',
  'avatars/avatar2.png',
  'avatars/avatar3.png',
  'avatars/avatar4.png',
];

// Emoji avatars shown in the picker (colourful & kid-friendly)
const EMOJI_AVATARS = [
  '🧑‍💻','👨‍💻','👩‍💻','🦊','🐼','🦁',
  '🐯','🦄','🐸','🐧','🦋','🌟',
  '⚡','🔥','💎','🚀','🎮','🎨',
  '🏆','⭐','🌈','🤖','👾','🎯',
];

// All available avatars: photos first, then emojis
const ALL_AVATARS = [...PHOTO_AVATARS, ...EMOJI_AVATARS];

// ── Storage ─────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'leaderboard_members_v2';

function loadMembers() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveMembers(m) { localStorage.setItem(STORAGE_KEY, JSON.stringify(m)); }

// ── State ────────────────────────────────────────────────────────────────────
let members = loadMembers();
let selectedAvatar = ALL_AVATARS[Math.floor(Math.random() * ALL_AVATARS.length)];

// ── DOM refs ─────────────────────────────────────────────────────────────────
const podiumWrapper   = document.getElementById('podiumWrapper');
const listBody        = document.getElementById('listBody');
const emptyState      = document.getElementById('emptyState');
const podiumSection   = document.getElementById('podiumSection');
const listSection     = document.getElementById('listSection');

const addModalOverlay = document.getElementById('addModalOverlay');
const openAddBtn      = document.getElementById('openAddModal');
const openAddEmptyBtn = document.getElementById('openAddEmpty');
const closeAddBtn     = document.getElementById('closeAddModal');
const addForm         = document.getElementById('addForm');
const memberNameInput = document.getElementById('memberName');
const memberPtsInput  = document.getElementById('memberPoints');
const avatarGrid      = document.getElementById('avatarGrid');

const settingsOverlay  = document.getElementById('settingsModalOverlay');
const openSettingsBtn  = document.getElementById('openSettings');
const closeSettingsBtn = document.getElementById('closeSettings');
const clearAllBtn      = document.getElementById('clearAllBtn');
const removeList       = document.getElementById('removeList');

const confirmOverlay   = document.getElementById('confirmModalOverlay');
const confirmTitle     = document.getElementById('confirmTitle');
const confirmMsg       = document.getElementById('confirmMsg');
const confirmIcon      = document.getElementById('confirmIcon');
const confirmOkBtn     = document.getElementById('confirmOk');
const confirmCancelBtn = document.getElementById('confirmCancel');

const toastEl = document.getElementById('toast');

// ── Toast ─────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

// ── Confirm modal ─────────────────────────────────────────────────────────────
let confirmCb = null;
function openConfirm(icon, title, msg, okLabel, cb) {
  confirmIcon.textContent  = icon;
  confirmTitle.textContent = title;
  confirmMsg.textContent   = msg;
  confirmOkBtn.textContent = okLabel;
  confirmCb = cb;
  confirmOverlay.classList.add('open');
}
confirmOkBtn.addEventListener('click', () => {
  confirmOverlay.classList.remove('open');
  if (confirmCb) { confirmCb(); confirmCb = null; }
});
confirmCancelBtn.addEventListener('click', () => {
  confirmOverlay.classList.remove('open');
  confirmCb = null;
});

// ── Sorted list ───────────────────────────────────────────────────────────────
function sorted() {
  return [...members].sort((a, b) => b.points - a.points);
}

// ── Avatar renderer (img or emoji) ───────────────────────────────────────────
function avatarHtml(avatar, size = 'full') {
  if (!avatar) avatar = EMOJI_AVATARS[0];
  if (avatar.startsWith('avatars/')) {
    return `<img src="${avatar}" alt="avatar" loading="lazy" />`;
  }
  return avatar; // emoji
}

// ── Confetti ──────────────────────────────────────────────────────────────────
function spawnConfetti() {
  const c = document.getElementById('confettiContainer');
  c.innerHTML = '';
  const colors = ['#a855f7','#ec4899','#facc15','#22c55e','#38bdf8','#f97316','#e879f9'];
  for (let i = 0; i < 55; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const isCircle = Math.random() > .5;
    p.style.cssText = `
      left:${Math.random()*100}%;
      top:${-10 - Math.random()*20}%;
      width:${5+Math.random()*9}px;
      height:${5+Math.random()*9}px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      border-radius:${isCircle?'50%':'3px'};
      animation-duration:${3+Math.random()*4}s;
      animation-delay:${Math.random()*5}s;
    `;
    c.appendChild(p);
  }
}

// ── Stars background ──────────────────────────────────────────────────────────
function createStars() {
  const bg = document.getElementById('starsBg');
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = 1 + Math.random() * 2.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      animation-duration:${2+Math.random()*4}s;
      animation-delay:${Math.random()*4}s;
    `;
    bg.appendChild(s);
  }
}

// ── Render podium ─────────────────────────────────────────────────────────────
function renderPodium(list) {
  podiumWrapper.innerHTML = '';
  if (!list.length) return;

  // Visual order: 2nd | 1st | 3rd
  const slots = [];
  if (list[1]) slots.push({ m: list[1], rank: 2 });
  if (list[0]) slots.push({ m: list[0], rank: 1 });
  if (list[2]) slots.push({ m: list[2], rank: 3 });

  const standClass = { 1:'stand-1', 2:'stand-2', 3:'stand-3' };
  const rankClass  = { 1:'rank1',   2:'rank2',   3:'rank3'   };
  const medals     = { 1:'🥇', 2:'🥈', 3:'🥉' };
  const rankDelay  = { 1:'.05s', 2:'.15s', 3:'.25s' };

  slots.forEach(({ m, rank }) => {
    const rc = rankClass[rank];
    const isPhoto = m.avatar && m.avatar.startsWith('avatars/');
    const avatarContent = isPhoto
      ? `<img src="${m.avatar}" alt="${escHtml(m.name)}" loading="lazy" />`
      : `<span style="font-size:${rank===1?'2.6rem':'2.2rem'}">${m.avatar || '🧑‍💻'}</span>`;

    const card = document.createElement('div');
    card.className = 'podium-card';
    card.style.animationDelay = rankDelay[rank];

    card.innerHTML = `
      <div class="p-avatar-wrap">
        ${rank === 1 ? '<div class="p-crown">👑</div>' : ''}
        <div class="p-avatar-ring ${isPhoto ? '' : 'no-img'} ${rc}">
          ${avatarContent}
        </div>
        <div class="p-rank-badge">${medals[rank]}</div>
      </div>
      <div class="p-name">${escHtml(m.name)}</div>
      ${rank === 1 ? '<div class="p-potm">⭐ Programmer of The Month</div>' : ''}
      <div class="p-points"><span class="p-pts-star">⭐</span> ${m.points.toLocaleString()} XP</div>
      <div class="p-stand ${standClass[rank]}">${rank === 1 ? '🏆' : ''}</div>
    `;
    podiumWrapper.appendChild(card);
  });
}

// ── Render list (rank 4+) ─────────────────────────────────────────────────────
function renderList(list) {
  listBody.innerHTML = '';
  const rest = list.slice(3);
  if (!rest.length) return;

  rest.forEach((m, idx) => {
    const rank = idx + 4;
    const isPhoto = m.avatar && m.avatar.startsWith('avatars/');
    const avatarContent = isPhoto
      ? `<img src="${m.avatar}" alt="${escHtml(m.name)}" loading="lazy" />`
      : `<span>${m.avatar || '🧑‍💻'}</span>`;

    const row = document.createElement('div');
    row.className = 'list-row';
    row.style.animationDelay = `${idx * 0.05}s`;
    row.innerHTML = `
      <span class="l-rank">#${rank}</span>
      <div class="l-user">
        <div class="l-avatar">${avatarContent}</div>
        <span class="l-name">${escHtml(m.name)}</span>
      </div>
      <span class="l-pts">⭐ ${m.points.toLocaleString()} XP</span>
      <button class="del-btn" data-id="${m.id}" title="Remove">🗑️</button>
    `;
    row.querySelector('.del-btn').addEventListener('click', () => {
      openConfirm('🗑️', 'Remove Member', `Remove "${m.name}" from the leaderboard?`, '🗑️ Remove', () => deleteMember(m.id));
    });
    listBody.appendChild(row);
  });
}

// ── Render remove list in settings ───────────────────────────────────────────
function renderRemoveList(list) {
  removeList.innerHTML = '';
  if (!list.length) {
    removeList.innerHTML = '<p style="color:var(--text-muted);font-size:.88rem;text-align:center;padding:14px;font-weight:700;">No members yet.</p>';
    return;
  }
  list.forEach((m, i) => {
    const isPhoto = m.avatar && m.avatar.startsWith('avatars/');
    const avContent = isPhoto ? `<img src="${m.avatar}" alt="" />` : `<span>${m.avatar || '🧑‍💻'}</span>`;

    const item = document.createElement('div');
    item.className = 'remove-item';
    item.innerHTML = `
      <div class="ri-avatar">${avContent}</div>
      <div class="ri-info">
        <div class="ri-name">${escHtml(m.name)}</div>
        <div class="ri-pts">⭐ ${m.points.toLocaleString()} XP</div>
      </div>
      <button class="btn-ri-del" data-id="${m.id}">Remove</button>
    `;
    item.querySelector('.btn-ri-del').addEventListener('click', () => {
      openConfirm('🗑️', 'Remove Member', `Remove "${m.name}" from the leaderboard?`, '🗑️ Remove', () => {
        deleteMember(m.id);
        closeModal(settingsOverlay);
      });
    });
    removeList.appendChild(item);
  });
}

// ── Build avatar picker ───────────────────────────────────────────────────────
function buildAvatarGrid() {
  avatarGrid.innerHTML = '';
  ALL_AVATARS.forEach(av => {
    const opt = document.createElement('div');
    opt.className = 'avatar-opt' + (av === selectedAvatar ? ' selected' : '');
    opt.title = av.startsWith('avatars/') ? 'Photo avatar' : av;

    if (av.startsWith('avatars/')) {
      opt.innerHTML = `<img src="${av}" alt="avatar" loading="lazy" />`;
    } else {
      opt.textContent = av;
    }

    opt.addEventListener('click', () => {
      selectedAvatar = av;
      avatarGrid.querySelectorAll('.avatar-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
    avatarGrid.appendChild(opt);
  });
}

// ── Main render ───────────────────────────────────────────────────────────────
function render() {
  const list = sorted();
  const hasPodium = list.length > 0;
  const hasRest   = list.length > 3;

  emptyState.style.display     = hasPodium ? 'none' : 'block';
  podiumSection.style.display  = hasPodium ? '' : 'none';
  listSection.style.display    = hasRest   ? '' : 'none';

  renderPodium(list);
  renderList(list);
  spawnConfetti();
}

// ── Add member ────────────────────────────────────────────────────────────────
addForm.addEventListener('submit', e => {
  e.preventDefault();
  const name   = memberNameInput.value.trim();
  const points = parseInt(memberPtsInput.value, 10);

  if (!name)                     { showToast('⚠️ Please enter a name!');    return; }
  if (isNaN(points)||points < 0) { showToast('⚠️ Enter valid points!');    return; }
  if (members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
    showToast('⚠️ This name already exists!'); return;
  }

  members.push({ id: Date.now().toString(), name, points, avatar: selectedAvatar });
  saveMembers(members);
  render();

  const rank = sorted().findIndex(m => m.name.toLowerCase() === name.toLowerCase()) + 1;
  showToast(`✅ ${name} added at rank #${rank}!`);

  addForm.reset();
  // Reset avatar to random
  selectedAvatar = ALL_AVATARS[Math.floor(Math.random() * ALL_AVATARS.length)];
  buildAvatarGrid();
  closeModal(addModalOverlay);
});

// ── Delete member ─────────────────────────────────────────────────────────────
function deleteMember(id) {
  const m = members.find(x => x.id === id);
  members = members.filter(x => x.id !== id);
  saveMembers(members);
  render();
  if (m) showToast(`🗑️ ${m.name} removed!`);
}

// ── Clear all ─────────────────────────────────────────────────────────────────
clearAllBtn.addEventListener('click', () => {
  openConfirm('🗑️', 'Clear All Data', 'This will permanently delete ALL members!', '⚠️ Clear Everything', () => {
    members = [];
    saveMembers(members);
    render();
    closeModal(settingsOverlay);
    showToast('🗑️ All data cleared!');
  });
});

// ── Modal open/close ──────────────────────────────────────────────────────────
function openModal(overlay) { overlay.classList.add('open'); }
function closeModal(overlay) { overlay.classList.remove('open'); }

function openAddModal() {
  buildAvatarGrid();
  addForm.reset();
  openModal(addModalOverlay);
  setTimeout(() => memberNameInput.focus(), 250);
}

openAddBtn.addEventListener('click', openAddModal);
openAddEmptyBtn.addEventListener('click', openAddModal);
closeAddBtn.addEventListener('click', () => closeModal(addModalOverlay));
addModalOverlay.addEventListener('click', e => { if (e.target === addModalOverlay) closeModal(addModalOverlay); });

openSettingsBtn.addEventListener('click', () => {
  renderRemoveList(sorted());
  openModal(settingsOverlay);
});
closeSettingsBtn.addEventListener('click', () => closeModal(settingsOverlay));
settingsOverlay.addEventListener('click', e => { if (e.target === settingsOverlay) closeModal(settingsOverlay); });
confirmOverlay.addEventListener('click', e => { if (e.target === confirmOverlay) closeModal(confirmOverlay); });

// ── Escape key ────────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal(addModalOverlay);
    closeModal(settingsOverlay);
    closeModal(confirmOverlay);
  }
});

// ── HTML escape ───────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Init ──────────────────────────────────────────────────────────────────────
createStars();
render();

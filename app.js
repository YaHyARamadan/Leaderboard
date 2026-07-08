/* =============================================
   LEADERBOARD APP — app.js  (v3 – Full Featured)
   Multi-Leaderboard · Edit · Export/Import · Fireworks
============================================= */

// ── Extended Emoji Avatars (48+) ─────────────────────────────────────────────
const EMOJI_AVATARS = [
  // Coders & People
  '🧑‍💻','👨‍💻','👩‍💻','🧑‍🎨','👨‍🎨','👩‍🎨',
  '🧑‍🚀','👨‍🚀','👩‍🚀','🦸','🦹','🧙',
  // Animals
  '🦊','🐼','🦁','🐯','🦄','🐸',
  '🐧','🦋','🐺','🦝','🐻','🐨',
  // Symbols & Objects
  '🌟','⚡','🔥','💎','🚀','🎮',
  '🎨','🏆','⭐','🌈','🤖','👾',
  '🎯','🎪','🎭','🎲','🧩','💡',
  '🌀','🔮','🎸','🥷','👑','🦅',
];

const PHOTO_AVATARS = [
  'avatars/avatar1.png',
  'avatars/avatar2.png',
  'avatars/avatar3.png',
  'avatars/avatar4.png',
];

const ALL_AVATARS = [...PHOTO_AVATARS, ...EMOJI_AVATARS];

// ── Multi-Leaderboard Storage ─────────────────────────────────────────────────
const BOARDS_KEY   = 'leaderboards_v3';
const ACTIVE_KEY   = 'active_board_v3';

function loadBoards() {
  try {
    const b = JSON.parse(localStorage.getItem(BOARDS_KEY));
    if (b && Object.keys(b).length) return b;
  } catch {}
  // Default board
  const def = { id: 'default', name: '🏆 Main Board', members: [] };
  const boards = { default: def };
  saveBoards(boards);
  return boards;
}
function saveBoards(boards) {
  localStorage.setItem(BOARDS_KEY, JSON.stringify(boards));
}
function loadActiveId() {
  return localStorage.getItem(ACTIVE_KEY) || 'default';
}
function saveActiveId(id) {
  localStorage.setItem(ACTIVE_KEY, id);
}

let boards    = loadBoards();
let activeId  = loadActiveId();
// Ensure activeId exists
if (!boards[activeId]) activeId = Object.keys(boards)[0];

function getMembers() { return boards[activeId]?.members || []; }
function setMembers(arr) {
  if (boards[activeId]) boards[activeId].members = arr;
  saveBoards(boards);
}

// ── Avatar state ──────────────────────────────────────────────────────────────
let selectedAvatar = ALL_AVATARS[Math.floor(Math.random() * ALL_AVATARS.length)];
let editSelectedAvatar = null;
let activeAvatarTab = 'emoji'; // 'emoji' | 'photo' | 'upload'
let editActiveAvatarTab = 'emoji';

// ── DOM refs ──────────────────────────────────────────────────────────────────
const podiumWrapper   = document.getElementById('podiumWrapper');
const listBody        = document.getElementById('listBody');
const emptyState      = document.getElementById('emptyState');
const podiumSection   = document.getElementById('podiumSection');
const listSection     = document.getElementById('listSection');
const boardTabsBar    = document.getElementById('boardTabsBar');
const heroBoardName   = document.getElementById('heroBoardName');

// Add Modal
const addModalOverlay = document.getElementById('addModalOverlay');
const openAddBtn      = document.getElementById('openAddModal');
const openAddEmptyBtn = document.getElementById('openAddEmpty');
const closeAddBtn     = document.getElementById('closeAddModal');
const addForm         = document.getElementById('addForm');
const memberNameInput = document.getElementById('memberName');
const memberPtsInput  = document.getElementById('memberPoints');
const avatarGrid      = document.getElementById('avatarGrid');
const addAvatarTabs   = document.getElementById('addAvatarTabs');
const addUploadInput  = document.getElementById('addUploadInput');
const addUploadZone   = document.getElementById('addUploadZone');
const addUploadPreview= document.getElementById('addUploadPreview');

// Edit Modal
const editModalOverlay  = document.getElementById('editModalOverlay');
const closeEditBtn      = document.getElementById('closeEditModal');
const editForm          = document.getElementById('editForm');
const editNameInput     = document.getElementById('editName');
const editPtsInput      = document.getElementById('editPoints');
const editAvatarGrid    = document.getElementById('editAvatarGrid');
const editAvatarTabs    = document.getElementById('editAvatarTabs');
const editUploadInput   = document.getElementById('editUploadInput');
const editUploadZone    = document.getElementById('editUploadZone');
const editUploadPreview = document.getElementById('editUploadPreview');
const editMemberId      = document.getElementById('editMemberId');

// Settings Modal
const settingsOverlay  = document.getElementById('settingsModalOverlay');
const openSettingsBtn  = document.getElementById('openSettings');
const closeSettingsBtn = document.getElementById('closeSettings');
const clearAllBtn      = document.getElementById('clearAllBtn');
const removeList       = document.getElementById('removeList');
const exportBtn        = document.getElementById('exportBtn');
const importBtn        = document.getElementById('importBtn');
const importFileInput  = document.getElementById('importFileInput');

// New Board Modal
const newBoardOverlay  = document.getElementById('newBoardModalOverlay');
const closeNewBoardBtn = document.getElementById('closeNewBoard');
const newBoardForm     = document.getElementById('newBoardForm');
const newBoardNameInput= document.getElementById('newBoardName');
const openNewBoardBtn  = document.getElementById('openNewBoard');

// Confirm Modal
const confirmOverlay   = document.getElementById('confirmModalOverlay');
const confirmTitle     = document.getElementById('confirmTitle');
const confirmMsg       = document.getElementById('confirmMsg');
const confirmIcon      = document.getElementById('confirmIcon');
const confirmOkBtn     = document.getElementById('confirmOk');
const confirmCancelBtn = document.getElementById('confirmCancel');

const toastEl = document.getElementById('toast');

// ── Toast ─────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'default') {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.className = 'toast show ' + type;
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

// ── Confirm modal ─────────────────────────────────────────────────────────────
let confirmCb = null;
function openConfirm(icon, title, msg, okLabel, cb) {
  confirmIcon.textContent  = icon;
  confirmTitle.textContent = title;
  confirmMsg.textContent   = msg;
  confirmOkBtn.textContent = okLabel;
  confirmCb = cb;
  openModal(confirmOverlay);
}
confirmOkBtn.addEventListener('click', () => {
  closeModal(confirmOverlay);
  if (confirmCb) { confirmCb(); confirmCb = null; }
});
confirmCancelBtn.addEventListener('click', () => {
  closeModal(confirmOverlay);
  confirmCb = null;
});

// ── Sorted list ───────────────────────────────────────────────────────────────
function sorted() {
  return [...getMembers()].sort((a, b) => b.points - a.points);
}

// ── Avatar renderer ───────────────────────────────────────────────────────────
function avatarHtml(avatar) {
  if (!avatar) return '🧑‍💻';
  if (avatar.startsWith('avatars/') || avatar.startsWith('data:')) {
    return `<img src="${avatar}" alt="avatar" loading="lazy" />`;
  }
  return avatar;
}

// ── Fireworks / Confetti ──────────────────────────────────────────────────────
function spawnConfetti(intense = false) {
  const c = document.getElementById('confettiContainer');
  c.innerHTML = '';
  const colors = ['#a855f7','#ec4899','#facc15','#22c55e','#38bdf8','#f97316','#e879f9','#fff'];
  const count = intense ? 90 : 55;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const isCircle = Math.random() > .5;
    const isRibbon = Math.random() > .7;
    p.style.cssText = `
      left:${Math.random()*100}%;
      top:${-10 - Math.random()*20}%;
      width:${isRibbon ? 3 : 5+Math.random()*9}px;
      height:${isRibbon ? 12+Math.random()*8 : 5+Math.random()*9}px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      border-radius:${isCircle?'50%':'3px'};
      animation-duration:${2.5+Math.random()*4}s;
      animation-delay:${Math.random()*(intense?2:5)}s;
    `;
    c.appendChild(p);
  }
}

function spawnFireworks() {
  const container = document.getElementById('fireworksContainer');
  container.innerHTML = '';
  const colors = ['#facc15','#ec4899','#a855f7','#38bdf8','#22c55e','#f97316'];
  for (let b = 0; b < 6; b++) {
    const burst = document.createElement('div');
    burst.className = 'fw-burst';
    burst.style.cssText = `
      left:${10 + Math.random()*80}%;
      top:${10 + Math.random()*50}%;
      animation-delay:${b * 0.35}s;
    `;
    const color = colors[b % colors.length];
    for (let p = 0; p < 12; p++) {
      const particle = document.createElement('div');
      particle.className = 'fw-particle';
      const angle = (p / 12) * 360;
      const dist = 60 + Math.random() * 60;
      const dx = Math.cos(angle * Math.PI / 180) * dist;
      const dy = Math.sin(angle * Math.PI / 180) * dist;
      particle.style.cssText = `
        background:${color};
        --dx:${dx}px; --dy:${dy}px;
        animation-delay:${b * 0.35}s;
        width:${3+Math.random()*4}px;
        height:${3+Math.random()*4}px;
      `;
      burst.appendChild(particle);
    }
    container.appendChild(burst);
  }
  // Auto-clear
  setTimeout(() => { if (container) container.innerHTML = ''; }, 4000);
}

// ── Stars ─────────────────────────────────────────────────────────────────────
function createStars() {
  const bg = document.getElementById('starsBg');
  for (let i = 0; i < 150; i++) {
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

// ── Sparkle on rank 1 card ────────────────────────────────────────────────────
function addSparkle(card) {
  setInterval(() => {
    const sp = document.createElement('div');
    sp.className = 'sparkle';
    sp.style.cssText = `
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      animation-duration:${0.6+Math.random()*0.6}s;
    `;
    card.appendChild(sp);
    setTimeout(() => sp.remove(), 1200);
  }, 300);
}

// ── Render podium ─────────────────────────────────────────────────────────────
function renderPodium(list) {
  podiumWrapper.innerHTML = '';
  if (!list.length) return;

  const slots = [];
  if (list[1]) slots.push({ m: list[1], rank: 2 });
  if (list[0]) slots.push({ m: list[0], rank: 1 });
  if (list[2]) slots.push({ m: list[2], rank: 3 });

  const standClass = { 1:'stand-1', 2:'stand-2', 3:'stand-3' };
  const rankClass  = { 1:'rank1',   2:'rank2',   3:'rank3' };
  const medals     = { 1:'🥇', 2:'🥈', 3:'🥉' };
  const rankDelay  = { 1:'.05s', 2:'.15s', 3:'.25s' };

  slots.forEach(({ m, rank }) => {
    const rc = rankClass[rank];
    const isImg = m.avatar && (m.avatar.startsWith('avatars/') || m.avatar.startsWith('data:'));
    const avatarContent = isImg
      ? `<img src="${m.avatar}" alt="${escHtml(m.name)}" loading="lazy" />`
      : `<span style="font-size:${rank===1?'2.6rem':'2.2rem'}">${m.avatar || '🧑‍💻'}</span>`;

    const card = document.createElement('div');
    card.className = 'podium-card';
    card.style.animationDelay = rankDelay[rank];

    card.innerHTML = `
      <div class="p-avatar-wrap">
        ${rank === 1 ? '<div class="p-crown">👑</div>' : ''}
        <div class="p-avatar-ring ${isImg ? '' : 'no-img'} ${rc}">
          ${avatarContent}
        </div>
        <div class="p-rank-badge">${medals[rank]}</div>
      </div>
      <div class="p-name">${escHtml(m.name)}</div>
      ${rank === 1 ? '<div class="p-potm">⭐ Programmer of The Month</div>' : ''}
      <div class="p-points"><span class="p-pts-star">⭐</span> ${m.points.toLocaleString()} XP</div>
      <button class="p-edit-btn" data-id="${m.id}" title="Edit">✏️</button>
      <div class="p-stand ${standClass[rank]}">${rank === 1 ? '🏆' : ''}</div>
    `;

    card.querySelector('.p-edit-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(m.id);
    });

    if (rank === 1) {
      setTimeout(() => addSparkle(card.querySelector('.p-avatar-wrap')), 500);
    }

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
    const isImg = m.avatar && (m.avatar.startsWith('avatars/') || m.avatar.startsWith('data:'));
    const avatarContent = isImg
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
      <div class="l-actions">
        <button class="edit-btn-row" data-id="${m.id}" title="Edit">✏️</button>
        <button class="del-btn" data-id="${m.id}" title="Remove">🗑️</button>
      </div>
    `;
    row.querySelector('.del-btn').addEventListener('click', () => {
      openConfirm('🗑️', 'Remove Member', `Remove "${m.name}" from the leaderboard?`, '🗑️ Remove', () => deleteMember(m.id));
    });
    row.querySelector('.edit-btn-row').addEventListener('click', () => openEditModal(m.id));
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
  list.forEach(m => {
    const isImg = m.avatar && (m.avatar.startsWith('avatars/') || m.avatar.startsWith('data:'));
    const avContent = isImg ? `<img src="${m.avatar}" alt="" />` : `<span>${m.avatar || '🧑‍💻'}</span>`;

    const item = document.createElement('div');
    item.className = 'remove-item';
    item.innerHTML = `
      <div class="ri-avatar">${avContent}</div>
      <div class="ri-info">
        <div class="ri-name">${escHtml(m.name)}</div>
        <div class="ri-pts">⭐ ${m.points.toLocaleString()} XP</div>
      </div>
      <div class="ri-btns">
        <button class="btn-ri-edit" data-id="${m.id}">✏️ Edit</button>
        <button class="btn-ri-del" data-id="${m.id}">🗑️ Del</button>
      </div>
    `;
    item.querySelector('.btn-ri-del').addEventListener('click', () => {
      openConfirm('🗑️', 'Remove Member', `Remove "${m.name}" from the leaderboard?`, '🗑️ Remove', () => {
        deleteMember(m.id);
        renderRemoveList(sorted());
      });
    });
    item.querySelector('.btn-ri-edit').addEventListener('click', () => {
      closeModal(settingsOverlay);
      openEditModal(m.id);
    });
    removeList.appendChild(item);
  });
}

// ── Build avatar grid (reusable) ──────────────────────────────────────────────
function buildAvatarGrid(gridEl, tabsEl, currentAvatar, onSelect, tab, uploadInput, uploadZone, uploadPreview) {
  // Render tabs
  tabsEl.innerHTML = `
    <button class="av-tab ${tab==='emoji'?'active':''}" data-tab="emoji">😊 Emoji</button>
    <button class="av-tab ${tab==='photo'?'active':''}" data-tab="photo">📷 Photos</button>
    <button class="av-tab ${tab==='upload'?'active':''}" data-tab="upload">⬆️ Upload</button>
  `;
  tabsEl.querySelectorAll('.av-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.tab;
      if (gridEl === avatarGrid) activeAvatarTab = t;
      else editActiveAvatarTab = t;
      buildAvatarGrid(gridEl, tabsEl, currentAvatar, onSelect, t, uploadInput, uploadZone, uploadPreview);
    });
  });

  gridEl.innerHTML = '';
  uploadZone.style.display = 'none';

  if (tab === 'upload') {
    uploadZone.style.display = 'flex';
    // If current is a data URL, show preview
    if (currentAvatar && currentAvatar.startsWith('data:')) {
      uploadPreview.innerHTML = `<img src="${currentAvatar}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--yellow);" />`;
    } else {
      uploadPreview.innerHTML = '<div class="upload-placeholder">📸<br><small>No image selected</small></div>';
    }
    return;
  }

  const list = tab === 'photo' ? PHOTO_AVATARS : EMOJI_AVATARS;
  list.forEach(av => {
    const opt = document.createElement('div');
    opt.className = 'avatar-opt' + (av === currentAvatar ? ' selected' : '');
    opt.title = av.startsWith('avatars/') ? 'Photo avatar' : av;

    if (av.startsWith('avatars/')) {
      opt.innerHTML = `<img src="${av}" alt="avatar" loading="lazy" />`;
    } else {
      opt.textContent = av;
    }

    opt.addEventListener('click', () => {
      onSelect(av);
      gridEl.querySelectorAll('.avatar-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
    gridEl.appendChild(opt);
  });
}

// ── Add modal avatar setup ────────────────────────────────────────────────────
function buildAddAvatarGrid() {
  buildAvatarGrid(
    avatarGrid, addAvatarTabs, selectedAvatar,
    (av) => { selectedAvatar = av; },
    activeAvatarTab, addUploadInput, addUploadZone, addUploadPreview
  );
}

// Add upload handler
addUploadInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('⚠️ Image must be < 2MB', 'warn'); return; }
  const reader = new FileReader();
  reader.onload = ev => {
    selectedAvatar = ev.target.result;
    addUploadPreview.innerHTML = `<img src="${selectedAvatar}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--yellow);" />`;
    showToast('✅ Image uploaded!');
  };
  reader.readAsDataURL(file);
});

addUploadZone.addEventListener('click', () => addUploadInput.click());

// ── Edit Member ───────────────────────────────────────────────────────────────
let editingMemberId = null;

function openEditModal(id) {
  const m = getMembers().find(x => x.id === id);
  if (!m) return;
  editingMemberId = id;
  editMemberId.value = id;
  editNameInput.value = m.name;
  editPtsInput.value  = m.points;
  editSelectedAvatar  = m.avatar || EMOJI_AVATARS[0];
  editActiveAvatarTab = 'emoji';
  if (editSelectedAvatar.startsWith('data:')) editActiveAvatarTab = 'upload';
  else if (editSelectedAvatar.startsWith('avatars/')) editActiveAvatarTab = 'photo';

  buildEditAvatarGrid();
  openModal(editModalOverlay);
  setTimeout(() => editNameInput.focus(), 250);
}

function buildEditAvatarGrid() {
  buildAvatarGrid(
    editAvatarGrid, editAvatarTabs, editSelectedAvatar,
    (av) => { editSelectedAvatar = av; },
    editActiveAvatarTab, editUploadInput, editUploadZone, editUploadPreview
  );
}

editUploadInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('⚠️ Image must be < 2MB', 'warn'); return; }
  const reader = new FileReader();
  reader.onload = ev => {
    editSelectedAvatar = ev.target.result;
    editUploadPreview.innerHTML = `<img src="${editSelectedAvatar}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--yellow);" />`;
    showToast('✅ Image uploaded!');
  };
  reader.readAsDataURL(file);
});

editUploadZone.addEventListener('click', () => editUploadInput.click());

editForm.addEventListener('submit', e => {
  e.preventDefault();
  const name   = editNameInput.value.trim();
  const points = parseInt(editPtsInput.value, 10);

  if (!name)                   { showToast('⚠️ Please enter a name!', 'warn'); return; }
  if (isNaN(points)||points<0) { showToast('⚠️ Enter valid points!', 'warn');  return; }

  const members = getMembers();
  const duplicate = members.find(m => m.name.toLowerCase()===name.toLowerCase() && m.id !== editingMemberId);
  if (duplicate)               { showToast('⚠️ Name already exists!', 'warn'); return; }

  const idx = members.findIndex(m => m.id === editingMemberId);
  if (idx === -1) return;
  members[idx] = { ...members[idx], name, points, avatar: editSelectedAvatar };
  setMembers(members);
  render();
  showToast(`✅ ${name} updated!`);
  closeModal(editModalOverlay);
});

closeEditBtn.addEventListener('click', () => closeModal(editModalOverlay));
editModalOverlay.addEventListener('click', e => { if (e.target === editModalOverlay) closeModal(editModalOverlay); });

// ── Main render ───────────────────────────────────────────────────────────────
function render() {
  const list = sorted();
  const hasPodium = list.length > 0;
  const hasRest   = list.length > 3;

  emptyState.style.display    = hasPodium ? 'none' : 'block';
  podiumSection.style.display = hasPodium ? '' : 'none';
  listSection.style.display   = hasRest   ? '' : 'none';

  renderPodium(list);
  renderList(list);
  renderBoardTabs();
  spawnConfetti();

  // Update hero board name
  if (heroBoardName) heroBoardName.textContent = boards[activeId]?.name || '🏆 Leaderboard';
}

// ── Add member ────────────────────────────────────────────────────────────────
addForm.addEventListener('submit', e => {
  e.preventDefault();
  const name   = memberNameInput.value.trim();
  const points = parseInt(memberPtsInput.value, 10);

  if (!name)                   { showToast('⚠️ Please enter a name!', 'warn');    return; }
  if (isNaN(points)||points<0) { showToast('⚠️ Enter valid points!', 'warn');    return; }
  const members = getMembers();
  if (members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
    showToast('⚠️ This name already exists!', 'warn'); return;
  }

  members.push({ id: Date.now().toString(), name, points, avatar: selectedAvatar });
  setMembers(members);
  render();
  spawnFireworks();

  const rank = sorted().findIndex(m => m.name.toLowerCase() === name.toLowerCase()) + 1;
  showToast(`🎉 ${name} added at rank #${rank}!`, 'success');

  addForm.reset();
  selectedAvatar = ALL_AVATARS[Math.floor(Math.random() * ALL_AVATARS.length)];
  activeAvatarTab = 'emoji';
  buildAddAvatarGrid();
  closeModal(addModalOverlay);
});

// ── Delete member ─────────────────────────────────────────────────────────────
function deleteMember(id) {
  let members = getMembers();
  const m = members.find(x => x.id === id);
  members = members.filter(x => x.id !== id);
  setMembers(members);
  render();
  if (m) showToast(`🗑️ ${m.name} removed!`);
}

// ── Clear all ─────────────────────────────────────────────────────────────────
clearAllBtn.addEventListener('click', () => {
  openConfirm('🗑️', 'Clear All Data', `This will permanently delete ALL members from "${boards[activeId]?.name}"!`, '⚠️ Clear Everything', () => {
    setMembers([]);
    render();
    closeModal(settingsOverlay);
    showToast('🗑️ All data cleared!');
  });
});

// ── Export Data ───────────────────────────────────────────────────────────────
exportBtn.addEventListener('click', () => {
  const board = boards[activeId];
  if (!board) return;
  const data = {
    exportedAt: new Date().toISOString(),
    version: 3,
    board: board,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `${board.name.replace(/[^a-z0-9]/gi,'_')}_backup.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📥 Data exported successfully!', 'success');
});

// ── Import Data ───────────────────────────────────────────────────────────────
importBtn.addEventListener('click', () => importFileInput.click());
importFileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      // Support v3 format (board object) or legacy (array of members)
      if (data.board && data.board.members) {
        const imported = data.board;
        // If board id already exists, ask to overwrite or create new
        if (boards[imported.id]) {
          imported.id = 'imported_' + Date.now();
        }
        imported.name = imported.name || '📦 Imported Board';
        boards[imported.id] = imported;
        saveBoards(boards);
        activeId = imported.id;
        saveActiveId(activeId);
        render();
        showToast(`✅ Imported "${imported.name}" with ${imported.members.length} members!`, 'success');
      } else if (Array.isArray(data)) {
        // Legacy: plain array of members
        const id = 'imported_' + Date.now();
        boards[id] = { id, name: '📦 Imported Board', members: data };
        saveBoards(boards);
        activeId = id;
        saveActiveId(activeId);
        render();
        showToast(`✅ Imported ${data.length} members!`, 'success');
      } else {
        showToast('❌ Invalid file format!', 'error');
      }
    } catch {
      showToast('❌ Could not read file!', 'error');
    }
    importFileInput.value = '';
  };
  reader.readAsText(file);
});

// ── Leaderboard Tabs ──────────────────────────────────────────────────────────
function renderBoardTabs() {
  boardTabsBar.innerHTML = '';
  Object.values(boards).forEach(board => {
    const tab = document.createElement('button');
    tab.className = 'board-tab' + (board.id === activeId ? ' active' : '');
    tab.innerHTML = `
      <span class="bt-name">${escHtml(board.name)}</span>
      ${Object.keys(boards).length > 1 ? `<span class="bt-del" data-id="${board.id}" title="Delete board">×</span>` : ''}
    `;
    tab.addEventListener('click', e => {
      if (e.target.classList.contains('bt-del')) {
        const bid = e.target.dataset.id;
        openConfirm('🗑️', 'Delete Board', `Delete board "${boards[bid]?.name}"? All its members will be lost!`, '🗑️ Delete', () => {
          delete boards[bid];
          saveBoards(boards);
          if (activeId === bid) activeId = Object.keys(boards)[0];
          saveActiveId(activeId);
          render();
          showToast('🗑️ Board deleted!');
        });
        return;
      }
      activeId = board.id;
      saveActiveId(activeId);
      render();
    });
    boardTabsBar.appendChild(tab);
  });

  // Add board button
  const addTab = document.createElement('button');
  addTab.className = 'board-tab-add';
  addTab.innerHTML = '＋ New Board';
  addTab.id = 'openNewBoard';
  addTab.addEventListener('click', () => {
    newBoardNameInput.value = '';
    openModal(newBoardOverlay);
    setTimeout(() => newBoardNameInput.focus(), 200);
  });
  boardTabsBar.appendChild(addTab);
}

// ── New Board Modal ────────────────────────────────────────────────────────────
newBoardForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = newBoardNameInput.value.trim();
  if (!name) { showToast('⚠️ Please enter a board name!', 'warn'); return; }
  const id = 'board_' + Date.now();
  boards[id] = { id, name, members: [] };
  saveBoards(boards);
  activeId = id;
  saveActiveId(activeId);
  render();
  closeModal(newBoardOverlay);
  showToast(`✅ Board "${name}" created!`, 'success');
});

closeNewBoardBtn.addEventListener('click', () => closeModal(newBoardOverlay));
newBoardOverlay.addEventListener('click', e => { if (e.target === newBoardOverlay) closeModal(newBoardOverlay); });

// ── Modal open/close ──────────────────────────────────────────────────────────
function openModal(overlay) { overlay.classList.add('open'); }
function closeModal(overlay) { overlay.classList.remove('open'); }

function openAddModal() {
  selectedAvatar = ALL_AVATARS[Math.floor(Math.random() * ALL_AVATARS.length)];
  activeAvatarTab = 'emoji';
  buildAddAvatarGrid();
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
    closeModal(editModalOverlay);
    closeModal(newBoardOverlay);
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

import { CHALLENGES, CATEGORIES, DIFFS, DIFF_LABEL } from './challenges.js';

const STORAGE_KEY = 'lifeng_ctfhub_progress_v1';
const $ = (selector) => document.querySelector(selector);

const state = {
  cat: 'all',
  diff: 'all',
  activeId: null,
  hintsShown: 0,
  solved: new Set(),
};

const toastEl = $('#toast');
let toastTimer = 0;

function toast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const ids = JSON.parse(raw);
    if (Array.isArray(ids)) {
      state.solved = new Set(ids.filter((id) => CHALLENGES.some((c) => c.id === id)));
    }
  } catch {
    state.solved = new Set();
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.solved]));
  } catch {
    toast('浏览器禁用了本地存储，本次进度不会被保存。');
  }
}

// 非加密哈希，仅用于本地校验，避免把 flag 明文放进页面。
function flagHash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]));

function solvedCount() {
  return CHALLENGES.filter((c) => state.solved.has(c.id)).length;
}

function totalXp() {
  return CHALLENGES.filter((c) => state.solved.has(c.id)).reduce((sum, c) => sum + c.xp, 0);
}

function updateStats() {
  const solved = solvedCount();
  const total = CHALLENGES.length;
  const xp = totalXp();
  const rate = Math.round((solved / total) * 100);
  $('#top-solved').textContent = String(solved);
  $('#top-xp').textContent = `${xp} XP`;
  $('#hero-solved').textContent = String(solved);
  $('#hero-xp').textContent = String(xp);
  $('#hero-rate').textContent = `${rate}%`;
  $('#hero-bar-fill').style.width = `${rate}%`;
}

function renderFilters() {
  $('#cat-filters').innerHTML = CATEGORIES.map(
    (cat) => `<button type="button" class="filter ${state.cat === cat.key ? 'is-active' : ''}" data-cat="${cat.key}">${cat.label}</button>`
  ).join('');
  $('#diff-filters').innerHTML = DIFFS.map(
    (diff) => `<button type="button" class="filter ${state.diff === diff.key ? 'is-active' : ''}" data-diff="${diff.key}">${diff.label}</button>`
  ).join('');
}

function diffDots(level) {
  return `<span class="diff-dots" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= level ? 'on' : ''}"></i>`).join('')}</span>`;
}

function renderGrid() {
  const filtered = CHALLENGES.filter(
    (challenge) => (state.cat === 'all' || challenge.cat === state.cat)
      && (state.diff === 'all' || String(challenge.difficulty) === state.diff)
  );
  $('#challenge-count').textContent = `${filtered.length} 道`;
  $('#empty').hidden = filtered.length > 0;
  $('#challenge-grid').innerHTML = filtered.map((challenge) => {
    const solved = state.solved.has(challenge.id);
    return `
      <button type="button" class="challenge-card ${solved ? 'is-solved' : ''}" data-id="${challenge.id}">
        <span class="card-top">
          <span class="chip">${CATEGORY_LABEL[challenge.cat]}</span>
          <span class="chip chip-mono ${solved ? 'chip-solved' : ''}">${solved ? '✓ 已通过' : DIFF_LABEL[challenge.difficulty]}</span>
        </span>
        <h3>${challenge.title}</h3>
        <span class="card-desc">${challenge.prompt}</span>
        <span class="card-foot">
          ${diffDots(challenge.difficulty)}
          <span>+${challenge.xp} XP</span>
        </span>
      </button>`;
  }).join('');
}

function openDrawer(id) {
  const challenge = CHALLENGES.find((c) => c.id === id);
  if (!challenge) return;
  state.activeId = id;
  state.hintsShown = 0;
  const solved = state.solved.has(id);

  $('#drawer-cat').textContent = CATEGORY_LABEL[challenge.cat];
  $('#drawer-diff').textContent = DIFF_LABEL[challenge.difficulty];
  $('#drawer-xp').textContent = `+${challenge.xp} XP`;
  $('#drawer-title').textContent = challenge.title;
  $('#drawer-prompt').textContent = challenge.prompt;
  $('#drawer-lang').textContent = challenge.artifact.lang;
  $('#drawer-artifact').textContent = challenge.artifact.text;
  $('#hint-count').textContent = `0/${challenge.hints.length}`;
  $('#hint-list').innerHTML = '';
  $('#show-hint').hidden = false;
  $('#show-hint').textContent = '先自己试，再看提示';
  $('#flag-input').value = '';
  $('#flag-msg').textContent = '';
  $('#flag-msg').className = 'flag-msg';
  $('#flag-form').hidden = solved;
  $('#solved-panel').hidden = !solved;
  $('#drawer-explain').textContent = solved ? challenge.explain : '';

  showLayer('#drawer');
  $('#drawer-close').focus();
  window.history.replaceState(null, '', `#c/${id}`);
}

function showLayer(selector) {
  document.querySelectorAll('.drawer.is-open').forEach((el) => el.classList.remove('is-open'));
  const drawer = $(selector);
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  $('#scrim').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLayers() {
  document.querySelectorAll('.drawer.is-open').forEach((el) => {
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
  });
  $('#scrim').hidden = true;
  document.body.style.overflow = '';
  if (state.activeId) window.history.replaceState(null, '', window.location.pathname);
  state.activeId = null;
}

function showHint() {
  const challenge = CHALLENGES.find((c) => c.id === state.activeId);
  if (!challenge || state.hintsShown >= challenge.hints.length) return;
  state.hintsShown += 1;
  const list = $('#hint-list');
  const item = document.createElement('div');
  item.className = 'hint-item';
  item.textContent = `H${state.hintsShown} · ${challenge.hints[state.hintsShown - 1]}`;
  list.appendChild(item);
  $('#hint-count').textContent = `${state.hintsShown}/${challenge.hints.length}`;
  $('#show-hint').textContent = state.hintsShown === 0 ? '先自己试，再看提示' : `显示提示 ${state.hintsShown + 1}`;
  if (state.hintsShown >= challenge.hints.length) $('#show-hint').hidden = true;
}

function submitFlag(event) {
  event.preventDefault();
  const challenge = CHALLENGES.find((c) => c.id === state.activeId);
  if (!challenge) return;
  const value = $('#flag-input').value.trim().toLowerCase();
  const message = $('#flag-msg');
  if (!value) {
    message.textContent = '先填入 flag。';
    message.className = 'flag-msg bad';
    return;
  }
  if (flagHash(value) === challenge.hash) {
    const firstTime = !state.solved.has(challenge.id);
    state.solved.add(challenge.id);
    saveProgress();
    renderGrid();
    updateStats();
    message.textContent = firstTime ? `验证通过 · +${challenge.xp} XP` : '这个挑战之前已经通过。';
    message.className = 'flag-msg ok';
    $('#solved-panel').hidden = false;
    $('#drawer-explain').textContent = challenge.explain;
    $('#flag-form').hidden = true;
    toast(firstTime ? `通过「${challenge.title}」 · +${challenge.xp} XP` : '已通过');
    if (firstTime) {
      window.setTimeout(() => {
        const next = CHALLENGES.find((c) => !state.solved.has(c.id));
        if (next) toast(`下一题可以试试「${next.title}」`);
      }, 2400);
    }
  } else {
    message.textContent = 'flag 不正确。再检查编码步骤与大小写。';
    message.className = 'flag-msg bad';
  }
}

// ---------- toolbox ----------
const MORSE_MAP = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
  5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
};
const MORSE_REVERSE = Object.fromEntries(Object.entries(MORSE_MAP).map(([key, value]) => [value, key]));

const b64Decode = (text) => {
  const normalized = text.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder('utf-8').decode(bytes);
};

const b64Encode = (text) => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

const hexDecode = (text) => {
  const hex = text.replace(/[^0-9a-f]/gi, '');
  if (hex.length % 2 !== 0) throw new Error('十六进制字符数必须是偶数');
  const pairs = hex.match(/.{2}/g) || [];
  const bytes = Uint8Array.from(pairs.map((pair) => parseInt(pair, 16)));
  return new TextDecoder('utf-8').decode(bytes);
};

const rot13 = (text) => text.replace(/[a-z]/gi, (char) => {
  const base = char <= 'Z' ? 65 : 97;
  return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
});

const caesar = (text, shift, encode) => {
  const n = (((encode ? shift : -shift) % 26) + 26) % 26;
  return text.replace(/[a-z]/gi, (char) => {
    const base = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + n) % 26) + base);
  });
};

const jwtPayload = (text) => {
  const part = text.trim().split('.')[1];
  if (!part) throw new Error('这不像一个 JWT（需要三段，用点分隔）');
  return JSON.stringify(JSON.parse(b64Decode(part)), null, 2);
};

const morseDecode = (text) => {
  const words = text.trim().split(/\s*\/\s*/);
  return words.map((word) => word.trim().split(/\s+/).map((code) => MORSE_REVERSE[code] || '?').join('')).join(' ');
};

const asciiDecode = (text) => {
  const parts = text.trim().split(/[\s,]+/).filter(Boolean);
  if (!parts.every((part) => /^\d{1,3}$/.test(part))) throw new Error('请提供用空格或逗号分隔的十进制数字');
  return parts.map((part) => String.fromCharCode(Number(part))).join('');
};

let toolShift = 3;

function toolOutput(text) {
  $('#tool-output').textContent = text;
  $('#tool-msg').textContent = '';
  $('#tool-msg').className = 'flag-msg';
}

function toolError(error) {
  $('#tool-output').textContent = '';
  $('#tool-msg').textContent = error instanceof Error ? error.message : '解码失败';
  $('#tool-msg').className = 'flag-msg bad';
}

const TOOL_OPS = [
  { label: 'Base64 解码', run: (text) => b64Decode(text) },
  { label: 'Base64 编码', run: (text) => b64Encode(text) },
  { label: 'URL 解码', run: (text) => decodeURIComponent(text.trim()) },
  { label: 'URL 编码', run: (text) => encodeURIComponent(text) },
  { label: 'Hex 解码', run: (text) => hexDecode(text) },
  { label: 'ROT13', run: (text) => rot13(text) },
  { label: 'JWT Payload', run: (text) => jwtPayload(text) },
  { label: '摩斯解码', run: (text) => morseDecode(text) },
  { label: 'ASCII 十进制', run: (text) => asciiDecode(text) },
  { label: '反转字符串', run: (text) => [...text].reverse().join('') },
  { label: '凯撒右移', run: (text) => caesar(text, toolShift, true) },
  { label: '凯撒左移', run: (text) => caesar(text, toolShift, false) },
];

function renderToolOps() {
  $('#tool-ops').innerHTML = TOOL_OPS.map((op, index) => `<button type="button" class="tool-op" data-op="${index}">${op.label}</button>`).join('');
}

function runTool(index) {
  const text = $('#tool-input').value;
  if (!text.trim()) {
    toolError(new Error('先粘贴要处理的内容'));
    return;
  }
  try {
    toolOutput(TOOL_OPS[index].run(text));
  } catch (error) {
    toolError(error);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('已复制到剪贴板');
  } catch {
    toast('复制失败，请手动选择内容。');
  }
}

// ---------- events ----------
document.addEventListener('click', (event) => {
  const catButton = event.target.closest('[data-cat]');
  if (catButton) {
    state.cat = catButton.dataset.cat;
    renderFilters();
    renderGrid();
    return;
  }
  const diffButton = event.target.closest('[data-diff]');
  if (diffButton) {
    state.diff = diffButton.dataset.diff;
    renderFilters();
    renderGrid();
    return;
  }
  const card = event.target.closest('[data-id]');
  if (card) {
    openDrawer(card.dataset.id);
    return;
  }
  const op = event.target.closest('[data-op]');
  if (op) runTool(Number(op.dataset.op));
});

$('#flag-form').addEventListener('submit', submitFlag);
$('#show-hint').addEventListener('click', showHint);
$('#drawer-close').addEventListener('click', closeLayers);
$('#scrim').addEventListener('click', closeLayers);

$('#open-tools').addEventListener('click', () => {
  showLayer('#tools');
  $('#tool-input').focus();
});
$('#tools-close').addEventListener('click', closeLayers);

$('#copy-artifact').addEventListener('click', () => {
  const challenge = CHALLENGES.find((c) => c.id === state.activeId);
  if (challenge) copyText(challenge.artifact.text);
});
$('#copy-tool-output').addEventListener('click', () => copyText($('#tool-output').textContent));

$('#tool-shift').addEventListener('input', (event) => {
  const value = Number(event.target.value);
  toolShift = Number.isFinite(value) ? value : 0;
});

$('#reset-progress').addEventListener('click', () => {
  if (!state.solved.size) {
    toast('还没有已通过的挑战。');
    return;
  }
  if (!window.confirm('确定清空本机的全部刷题进度吗？此操作不可撤销。')) return;
  state.solved.clear();
  saveProgress();
  renderGrid();
  updateStats();
  closeLayers();
  toast('进度已清空');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeLayers();
});

// ---------- init ----------
loadProgress();
renderFilters();
renderGrid();
updateStats();
renderToolOps();

if (window.location.hash.startsWith('#c/')) {
  openDrawer(window.location.hash.slice(3));
}

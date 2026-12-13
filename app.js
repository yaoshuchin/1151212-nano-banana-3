const ACCESS_KEY_HASH = '5cae49b1fea5b5b969cdc931b8338968940c92309aa2339360cdd5c77be4a4ff';
const SESSION_FLAG = 'nb3_access_granted_v1';

let courseData = null;
let currentDeck = 1;
let currentSlide = 1;
let currentStyleCat = '全部';
let mdExpanded = false;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function encodePath(relPath) {
  return relPath
    .replaceAll('\\', '/')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text.trim());
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('已複製到剪貼簿');
  } catch {
    showToast('複製失敗，請手動選取');
  }
}

function openLightbox(src, title) {
  $('#lightbox-img').src = src;
  $('#lightbox-img').alt = title;
  $('#lightbox-title').textContent = title;
  $('#lightbox-download').href = src;
  $('#lightbox').classList.remove('hidden');
}

function closeLightbox() {
  $('#lightbox').classList.add('hidden');
  $('#lightbox-img').src = '';
}

/* 門禁驗證流程 */
async function initAuth() {
  const gate = $('#auth-gate');
  const shell = $('#app-shell');

  if (sessionStorage.getItem(SESSION_FLAG) === '1') {
    gate.classList.add('hidden');
    shell.classList.remove('hidden');
    await loadCourseData();
    return;
  }

  $('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#access-key-input').value;
    const errEl = $('#auth-error');
    const hashed = await sha256Hex(input);
    if (hashed === ACCESS_KEY_HASH) {
      sessionStorage.setItem(SESSION_FLAG, '1');
      errEl.textContent = '';
      gate.classList.add('hidden');
      shell.classList.remove('hidden');
      await loadCourseData();
    } else {
      errEl.textContent = '存取金鑰驗證失敗，請重新確認後再試。';
      $('#access-key-input').select();
    }
  });
}

async function loadCourseData() {
  if (courseData) return;
  const res = await fetch('data/course_data.json');
  courseData = await res.json();
  renderAll();
}

function createMediaCard(file, labelOverride = '') {
  const url = encodePath(file.path);
  const title = labelOverride || file.name;
  const card = document.createElement('div');
  card.className = 'media-card';
  card.innerHTML = `
    <img class="media-thumb" loading="lazy" src="${url}" alt="${escapeHtml(title)}" />
    <div class="media-body">
      <div class="media-title">${escapeHtml(title)}</div>
      <div class="media-actions">
        <span class="file-meta">${file.size_mb} MB</span>
        <a class="btn btn-outline btn-sm" href="${url}" download>⬇ 下載</a>
      </div>
    </div>
  `;
  card.querySelector('.media-thumb').addEventListener('click', () => openLightbox(url, title));
  return card;
}

function createVideoCard(file) {
  const url = encodePath(file.path);
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <video controls preload="metadata" src="${url}"></video>
    <h4>${escapeHtml(file.name)}</h4>
    <div class="media-actions">
      <span class="file-meta">${file.size_mb} MB</span>
      <a class="btn btn-outline btn-sm" href="${url}" download>⬇ 下載 MP4</a>
    </div>
  `;
  return card;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderAll() {
  renderOverview();
  renderSlides();
  renderPrompts();
  renderStyles();
  renderGallery();
  renderMediaAndFiles();
}

function renderOverview() {
  const infGrid = $('#infographics-grid');
  infGrid.innerHTML = '';
  const infoFiles = courseData.files.filter(
    (f) =>
      f.folder === '1151212-聰賢-AI精準修圖實戰指南' &&
      f.ext === '.png'
  );
  infoFiles.forEach((f) => infGrid.appendChild(createMediaCard(f)));

  const notesBox = $('#notes-content');
  notesBox.innerHTML = courseData.notes_lines
    .slice(0, 14)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');

  const commBox = $('#community-box');
  commBox.innerHTML = courseData.community_lines
    .map((line) => {
      const linked = escapeHtml(line).replace(
        /(https?:\/\/[^\s]+)/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
      );
      return `<div>${linked}</div>`;
    })
    .join('');
}

function renderSlides() {
  const updateStage = () => {
    const path = `materials/1151212-聰賢-AI精準修圖實戰指南/1151212-聰賢-Nano Banana 3 影像創作指南${currentDeck}/投影片${currentSlide}.JPG`;
    const url = encodePath(path);
    const img = $('#slide-main-img');
    img.src = url;
    img.alt = `影像創作指南 ${currentDeck} 第 ${currentSlide} 頁`;
    $('#slide-counter').textContent = `指南 ${currentDeck} · ${currentSlide} / 21`;

    $$('#slide-thumbs .thumb-item').forEach((el, idx) => {
      el.classList.toggle('active', idx + 1 === currentSlide);
    });
  };

  const renderThumbs = () => {
    const thumbs = $('#slide-thumbs');
    thumbs.innerHTML = '';
    for (let i = 1; i <= 21; i++) {
      const path = `materials/1151212-聰賢-AI精準修圖實戰指南/1151212-聰賢-Nano Banana 3 影像創作指南${currentDeck}/投影片${i}.JPG`;
      const item = document.createElement('div');
      item.className = `thumb-item ${i === currentSlide ? 'active' : ''}`;
      item.innerHTML = `<img src="${encodePath(path)}" alt="第 ${i} 頁" /><span class="thumb-num">${i}</span>`;
      item.addEventListener('click', () => {
        currentSlide = i;
        updateStage();
      });
      thumbs.appendChild(item);
    }
    updateStage();
  };

  $$('#deck-switcher button').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentDeck = Number(btn.dataset.deck);
      currentSlide = 1;
      $$('#deck-switcher button').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-outline', b !== btn);
      });
      renderThumbs();
    });
  });

  $('#slide-prev').addEventListener('click', () => {
    currentSlide = currentSlide > 1 ? currentSlide - 1 : 21;
    updateStage();
  });

  $('#slide-next').addEventListener('click', () => {
    currentSlide = currentSlide < 21 ? currentSlide + 1 : 1;
    updateStage();
  });

  $('#slide-main-img').addEventListener('click', () => {
    openLightbox($('#slide-main-img').src, `影像創作指南 ${currentDeck} - 第 ${currentSlide} 頁`);
  });

  document.addEventListener('keydown', (e) => {
    if (!$('#tab-slides').classList.contains('active')) return;
    if (e.key === 'ArrowLeft') $('#slide-prev').click();
    if (e.key === 'ArrowRight') $('#slide-next').click();
  });

  const pptxBox = $('#pptx-downloads');
  pptxBox.innerHTML = '';
  courseData.files
    .filter((f) => f.ext === '.pptx')
    .forEach((f) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <span class="card-tag">PPTX 簡報</span>
        <h4>${escapeHtml(f.name)}</h4>
        <div class="media-actions">
          <span class="file-meta">${f.size_mb} MB</span>
          <a class="btn btn-primary btn-sm" href="${encodePath(f.path)}" download>⬇ 下載簡報</a>
        </div>
      `;
      pptxBox.appendChild(card);
    });

  renderThumbs();
}

function parsePromptBlocks(lines) {
  const blocks = [];
  let current = null;
  for (const line of lines) {
    if (line.startsWith('【') && line.includes('】')) {
      if (current) blocks.push(current);
      current = { title: line, step: '', body: [] };
    } else if (current) {
      if (!current.step && (line.startsWith('（') || line.startsWith('('))) {
        current.step = line;
      } else {
        current.body.push(line);
      }
    }
  }
  if (current) blocks.push(current);
  return blocks;
}

function renderPrompts(keyword = '') {
  const kw = keyword.trim().toLowerCase();
  const blocks = parsePromptBlocks(courseData.prompts_lines).filter(
    (b) =>
      !kw ||
      b.title.toLowerCase().includes(kw) ||
      b.step.toLowerCase().includes(kw) ||
      b.body.join('\n').toLowerCase().includes(kw)
  );

  const grid = $('#prompts-grid');
  grid.innerHTML = '';
  blocks.forEach((b) => {
    const promptText = b.body.join('\n');
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <span class="card-tag">${escapeHtml(b.title)}</span>
      ${b.step ? `<p class="file-meta">${escapeHtml(b.step)}</p>` : ''}
      <div class="prompt-box">${escapeHtml(promptText)}</div>
      <button class="btn btn-primary btn-sm copy-btn" type="button">📋 複製提示詞</button>
    `;
    card.querySelector('.copy-btn').addEventListener('click', () => copyText(promptText));
    grid.appendChild(card);
  });

  // 小小練習與毛坯房練習
  const practiceGrid = $('#practice-grid');
  practiceGrid.innerHTML = '';
  const practiceRaw = courseData.practice_lines.join('\n');
  const sections = [
    {
      title: '毛坯房 10 種裝潢風格實拍',
      text: courseData.room_lines.join('\n'),
    },
    {
      title: '課堂進階提示詞合集（太空人／清明上河圖 8K／寫實抓拍／微距／四格漫畫）',
      text: practiceRaw,
    },
  ];
  sections
    .filter((s) => !kw || s.title.toLowerCase().includes(kw) || s.text.toLowerCase().includes(kw))
    .forEach((s) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <span class="card-tag">進階實作</span>
        <h4>${escapeHtml(s.title)}</h4>
        <div class="prompt-box">${escapeHtml(s.text)}</div>
        <button class="btn btn-outline btn-sm copy-btn" type="button">📋 複製內容</button>
      `;
      card.querySelector('.copy-btn').addEventListener('click', () => copyText(s.text));
      practiceGrid.appendChild(card);
    });
}

function renderStyles(keyword = '') {
  const kw = keyword.trim().toLowerCase();
  const list = courseData.styles.filter((s) => {
    const catMatch = currentStyleCat === '全部' || s.category === currentStyleCat;
    const kwMatch =
      !kw ||
      s.name.toLowerCase().includes(kw) ||
      s.command.toLowerCase().includes(kw) ||
      s.description.toLowerCase().includes(kw) ||
      s.use_case.toLowerCase().includes(kw) ||
      s.prompt.toLowerCase().includes(kw);
    return catMatch && kwMatch;
  });

  const grid = $('#styles-grid');
  grid.innerHTML = '';
  list.forEach((s) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="media-actions">
        <span class="card-tag">${escapeHtml(s.category)}</span>
        <span class="style-cmd">${escapeHtml(s.command)}</span>
      </div>
      <h4>${escapeHtml(s.name)}</h4>
      <p style="font-size:0.88rem; margin:4px 0;">${escapeHtml(s.description)}</p>
      <div class="file-meta">適用：${escapeHtml(s.use_case)}</div>
      <div class="prompt-box">${escapeHtml(s.prompt)}</div>
      <button class="btn btn-primary btn-sm copy-btn" type="button">📋 複製範例提示詞</button>
    `;
    card.querySelector('.copy-btn').addEventListener('click', () => copyText(s.prompt));
    grid.appendChild(card);
  });
}

function renderGallery() {
  const qmGrid = $('#gallery-qingming');
  const logoGrid = $('#gallery-logo');
  const otherGrid = $('#gallery-others');
  qmGrid.innerHTML = '';
  logoGrid.innerHTML = '';
  otherGrid.innerHTML = '';

  const imgExts = new Set(['.jpg', '.jpeg', '.png', '.gif']);
  const images = courseData.files.filter(
    (f) =>
      imgExts.has(f.ext) &&
      !f.folder.includes('影像創作指南') &&
      !(f.folder === '1151212-聰賢-AI精準修圖實戰指南' && f.ext === '.png')
  );

  images.forEach((f) => {
    if (f.name.includes('清明上河圖') || f.folder.includes('《清明上河圖》')) {
      qmGrid.appendChild(createMediaCard(f));
    } else if (f.name.includes('投中')) {
      logoGrid.appendChild(createMediaCard(f));
    } else {
      otherGrid.appendChild(createMediaCard(f));
    }
  });
}

function renderMediaAndFiles(fileKeyword = '') {
  const museGrid = $('#muse-videos');
  const codexGrid = $('#codex-videos');
  if (!museGrid.children.length) {
    courseData.files
      .filter((f) => f.ext === '.mp4' && f.folder.includes('Muse'))
      .forEach((f) => museGrid.appendChild(createVideoCard(f)));

    courseData.files
      .filter((f) => f.ext === '.mp4' && f.folder.includes('Codex'))
      .forEach((f) => codexGrid.appendChild(createVideoCard(f)));

    $('#notebooklm-preview').textContent = courseData.notebooklm_md;
  }

  const kw = fileKeyword.trim().toLowerCase();
  const table = $('#all-files-table');
  table.innerHTML = '';
  courseData.files
    .filter((f) => !kw || f.name.toLowerCase().includes(kw) || f.folder.toLowerCase().includes(kw))
    .forEach((f) => {
      const row = document.createElement('div');
      row.className = 'file-row';
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(f.name)}</strong>
          <div class="file-meta">${escapeHtml(f.folder)} · ${f.size_mb} MB</div>
        </div>
        <a class="btn btn-outline btn-sm" href="${encodePath(f.path)}" download>⬇ 下載</a>
      `;
      table.appendChild(row);
    });
}

/* 事件綁定 */
document.addEventListener('DOMContentLoaded', () => {
  initAuth();

  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.tab-btn').forEach((b) => b.classList.remove('active'));
      $$('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      $(`#tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  $('#theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
  });

  $('#lock-btn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_FLAG);
    location.reload();
  });

  $('#prompt-search').addEventListener('input', (e) => renderPrompts(e.target.value));
  $('#style-search').addEventListener('input', (e) => renderStyles(e.target.value));
  $('#file-search').addEventListener('input', (e) => renderMediaAndFiles(e.target.value));

  $$('#style-filters .filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      currentStyleCat = chip.dataset.cat;
      $$('#style-filters .filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderStyles($('#style-search').value);
    });
  });

  $('#toggle-md-btn').addEventListener('click', () => {
    mdExpanded = !mdExpanded;
    $('#notebooklm-preview').classList.toggle('expanded', mdExpanded);
    $('#toggle-md-btn').textContent = mdExpanded ? '收合逐字稿' : '展開完整逐字稿';
  });

  $('#lightbox-close').addEventListener('click', closeLightbox);
  $('#lightbox').addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});

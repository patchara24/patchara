import { DRIVE_FOLDERS_CONFIG } from '../utils/driveAlbums.js';
import { escapeHtml, safeUrl } from './dom.js';
import { iconSvg } from './icons.js';

const API_URL = DRIVE_FOLDERS_CONFIG.apiUrl;
const DEFAULT_FOLDER_INDEX = 0;
const FOLDERS = DRIVE_FOLDERS_CONFIG.folders;
const TOPIC_TO_FOLDER_INDEX = DRIVE_FOLDERS_CONFIG.topicToFolderIndex;

const topicSelectedIndexMap = {};

function getActiveAppsScriptApiUrl(overrideApiUrl = '') {
  const cleanOverride = String(overrideApiUrl || '').trim();
  if (cleanOverride && cleanOverride.startsWith('https://script.google.com/')) {
    return cleanOverride;
  }
  try {
    const saved = window.localStorage?.getItem('km_apps_script_api_url');
    if (saved && saved.startsWith('https://script.google.com/')) {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return API_URL;
}

function renderDriveDocsImagesInnerHtml(
  initialFolder,
  selectedIndex,
  selectId,
  embedded
) {
  const headerSelectorHtml = embedded
    ? ''
    : `<div class="mb-5 flex flex-col gap-3 rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] px-4 py-3 md:flex-row md:items-center md:justify-between">
      <div class="flex items-center gap-3 min-w-0">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#742B90] to-[#9A5DAE] text-[#FDE68A] shadow-xs">
          ${iconSvg('folder-open', 'h-5 w-5')}
        </span>
        <div class="min-w-0">
          <h2 data-ddi-heading class="font-display truncate text-base sm:text-lg font-bold text-[#431853]">
            ${escapeHtml(initialFolder.title)}
          </h2>
          <p class="mt-0.5 text-xs text-[#6B4A7A]">
            แสดงรายการเอกสารและภาพหลักฐานของโฟลเดอร์ที่เลือก
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <label for="${escapeHtml(selectId)}" class="text-xs font-bold text-[#431853]">เลือกโฟลเดอร์:</label>
        <select
          id="${escapeHtml(selectId)}"
          data-ddi-select
          class="rounded-lg border border-[#D5B9E1] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#431853] shadow-2xs transition hover:border-[#B98CCA] focus:border-[#742B90] focus:outline-none focus:ring-2 focus:ring-[#742B90]/20 cursor-pointer"
        >
          ${FOLDERS.map(
            (item, idx) =>
              `<option value="${idx}" ${idx === selectedIndex ? 'selected' : ''}>${escapeHtml(item.title)}</option>`
          ).join('')}
        </select>
      </div>
    </div>`;

  const innerContent = `${headerSelectorHtml}

    <div data-ddi-status class="${
      embedded
        ? 'rounded-xl border border-[#D5B9E1] bg-white py-10 text-center text-sm font-medium text-[#6B4A7A] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]'
        : 'py-12 text-center text-sm font-medium text-[#6B4A7A]'
    }">
      กำลังโหลดข้อมูล...
    </div>

    <div data-ddi-content-wrapper class="${embedded ? 'space-y-6' : 'space-y-8'} hidden">
      <section class="overflow-hidden rounded-2xl border-[1.5px] border-[#B98CCA] bg-white shadow-[0_4px_20px_-2px_rgba(116,43,144,0.08)]">
        <div class="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7] px-4 py-3 text-white">
          <h3 data-ddi-docs-title class="font-display text-sm sm:text-base font-bold text-white">
            📄 รายการเอกสาร
          </h3>
          <a
            data-ddi-open-doc-drive
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 rounded-xl bg-[#FBBF24] px-3 py-1.5 text-xs font-bold text-[#2A0F35] shadow transition hover:bg-[#F59E0B]"
          >
            <span>เปิดโฟลเดอร์เอกสารใน Drive ↗</span>
          </a>
        </div>

        <div class="bg-[#FAF6FB]/80 p-3">
          <div data-ddi-docs-empty class="hidden rounded-xl border border-[#D5B9E1] bg-[#F4ECF7]/75 py-8 text-center text-sm font-medium text-[#431853]">
            ไม่พบรายการเอกสารในโฟลเดอร์นี้
          </div>

          <div data-ddi-docs-panel class="hidden">
            <div data-ddi-docs-tbody class="space-y-2"></div>
          </div>
        </div>
      </section>

      <section class="overflow-hidden rounded-2xl border-[1.5px] border-[#B98CCA] bg-white shadow-[0_4px_20px_-2px_rgba(116,43,144,0.08)]">
        <div class="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7] px-4 py-3 text-white">
          <div class="flex items-center gap-2">
            ${iconSvg('camera', 'h-4 w-4 shrink-0 text-[#FDE68A]')}
            <h3 data-ddi-images-title class="font-display text-sm sm:text-base font-bold text-white">
              🖼️ ภาพหลักฐาน
            </h3>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-ddi-randomize-cover
              class="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-[#FDE68A] transition hover:bg-white/25 cursor-pointer"
            >
              ${iconSvg('sparkles', 'h-3.5 w-3.5')}
              <span>สุ่มหน้าปก</span>
            </button>
            <a
              data-ddi-open-img-drive
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 rounded-xl bg-[#FBBF24] px-3 py-1.5 text-xs font-bold text-[#2A0F35] shadow transition hover:bg-[#F59E0B]"
            >
              <span>เปิดโฟลเดอร์รูปภาพใน Drive ↗</span>
            </a>
          </div>
        </div>

        <div class="bg-[#FAF6FB]/80 p-3">
          <div data-ddi-images-empty class="hidden rounded-xl border border-[#D5B9E1] bg-[#F4ECF7]/75 py-8 text-center text-sm font-medium text-[#431853]">
            ไม่พบรูปภาพในโฟลเดอร์นี้
          </div>

          <div data-ddi-images-panel class="hidden"></div>
        </div>
      </section>
    </div>`;

  const lightboxHtml = `<div
    data-ddi-lightbox-modal
    class="hidden fixed inset-0 z-50 bg-black/85 flex-col items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
  >
    <img data-ddi-lightbox-img src="" alt="ภาพขยาย" class="max-w-[90vw] max-h-[78vh] rounded-xl shadow-2xl object-contain" />
    <div class="mt-3 flex flex-wrap items-center justify-center gap-3 text-white">
      <span data-ddi-lightbox-title class="text-sm font-medium"></span>
      <a data-ddi-lightbox-link href="#" target="_blank" rel="noopener noreferrer" class="px-3.5 py-1.5 rounded-lg bg-[#1a73e8] text-xs font-semibold hover:bg-[#1557b0]">
        เปิดต้นฉบับ ↗
      </a>
      <button type="button" data-ddi-lightbox-close class="px-3.5 py-1.5 rounded-lg bg-white/20 text-xs font-semibold hover:bg-white/30 cursor-pointer">
        ปิด (ESC)
      </button>
    </div>
  </div>`;

  if (embedded) {
    return `${innerContent}${lightboxHtml}`;
  }

  return `<div class="max-w-5xl mx-auto rounded-2xl border border-[#D5B9E1] bg-white p-5 sm:p-7 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]">
    ${innerContent}
  </div>
  ${lightboxHtml}`;
}

function mountDriveDocsImagesWidget(host, initialIndex, onSelectChange, options) {
  let selectedIndex = initialIndex;
  let loadGeneration = 0;
  const initialFolder = FOLDERS[selectedIndex] ?? FOLDERS[0];

  host.innerHTML = renderDriveDocsImagesInnerHtml(
    initialFolder,
    selectedIndex,
    options.selectId,
    options.embedded
  );

  const selectEl = host.querySelector('[data-ddi-select]');
  const headingEl = host.querySelector('[data-ddi-heading]');
  const openDocDriveBtn = host.querySelector('[data-ddi-open-doc-drive]');
  const openImgDriveBtn = host.querySelector('[data-ddi-open-img-drive]');
  const statusBox = host.querySelector('[data-ddi-status]');
  const contentWrapper = host.querySelector('[data-ddi-content-wrapper]');

  const docsTitle = host.querySelector('[data-ddi-docs-title]');
  const docsEmpty = host.querySelector('[data-ddi-docs-empty]');
  const docsPanel = host.querySelector('[data-ddi-docs-panel]');
  const docsTbody = host.querySelector('[data-ddi-docs-tbody]');

  const imagesTitle = host.querySelector('[data-ddi-images-title]');
  const imagesEmpty = host.querySelector('[data-ddi-images-empty]');
  const imagesPanel = host.querySelector('[data-ddi-images-panel]');
  const randomizeCoverBtn = host.querySelector('[data-ddi-randomize-cover]');

  const lightboxModal = host.querySelector('[data-ddi-lightbox-modal]');
  const lightboxImg = host.querySelector('[data-ddi-lightbox-img]');
  const lightboxTitle = host.querySelector('[data-ddi-lightbox-title]');
  const lightboxLink = host.querySelector('[data-ddi-lightbox-link]');
  const lightboxCloseBtn = host.querySelector('[data-ddi-lightbox-close]');

  let currentImages = [];
  let currentCoverIndex = 0;
  let currentFolderTitle = initialFolder.title;

  const openLightbox = (imgSrc, title, linkUrl) => {
    if (!lightboxModal || !lightboxImg || !lightboxTitle || !lightboxLink) return;
    lightboxImg.src = safeUrl(imgSrc, '#');
    lightboxTitle.textContent = title;
    lightboxLink.href = safeUrl(linkUrl, '#');
    lightboxModal.classList.remove('hidden');
    lightboxModal.classList.add('flex');
  };

  const closeLightbox = () => {
    if (!lightboxModal) return;
    lightboxModal.classList.add('hidden');
    lightboxModal.classList.remove('flex');
  };

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
      closeLightbox();
    }
  });

  const onKeyDown = (e) => {
    if (!host.isConnected) {
      document.removeEventListener('keydown', onKeyDown);
      return;
    }
    if (e.key === 'Escape' && lightboxModal && !lightboxModal.classList.contains('hidden')) {
      closeLightbox();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const renderDocs = (files, driveUrl) => {
    if (docsTitle) {
      docsTitle.textContent = `📄 รายการเอกสาร (${files.length} รายการ)`;
    }
    if (!docsPanel || !docsEmpty || !docsTbody) return;

    if (files.length === 0) {
      docsPanel.classList.add('hidden');
      docsEmpty.classList.remove('hidden');
      return;
    }

    docsEmpty.classList.add('hidden');
    docsTbody.innerHTML = files
      .map((file, i) => {
        const href = safeUrl(file.url || driveUrl, driveUrl);
        return `<div class="group flex flex-col gap-2.5 rounded-xl border border-[#D5B9E1] bg-[#E7D8EF]/75 p-3 text-[#2A0F35] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-all hover:border-[#B98CCA] hover:bg-[#F4ECF7] sm:flex-row sm:items-center sm:justify-between">
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] font-mono text-xs font-bold text-[#742B90] shadow-xs tabular-nums">
              ${i + 1}
            </span>
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-bold text-[#2A0F35]" title="${escapeHtml(file.name)}">
                ${escapeHtml(file.name)}
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span class="rounded-md border border-[#D5B9E1] bg-white/95 px-2 py-0.5 font-bold text-[#431853]">
                  ${escapeHtml(file.type || 'FILE')}
                </span>
                <span class="rounded-md bg-[#9A5DAE] px-2 py-0.5 font-bold text-white tabular-nums">
                  ${escapeHtml(file.createdDate || '-')}
                </span>
                <span class="rounded-md bg-[#FBBF24]/90 px-2 py-0.5 font-bold text-[#2A0F35]">
                  ${escapeHtml(file.status || 'บันทึกแล้ว')}
                </span>
              </div>
            </div>
          </div>
          <a
            href="${escapeHtml(href)}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-[#814297] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#742B90]"
          >
            <span>เปิดไฟล์ ↗</span>
          </a>
        </div>`;
      })
      .join('');
    docsPanel.classList.remove('hidden');
  };

  const renderSelectedCoverCard = () => {
    if (!imagesPanel || currentImages.length === 0) return;
    const cover = currentImages[currentCoverIndex] ?? currentImages[0];
    if (!cover) return;

    imagesPanel.innerHTML = `<div class="group w-full sm:w-1/2 lg:w-[30%] overflow-hidden rounded-xl border border-[#D5B9E1] bg-[#E7D8EF]/75 text-[#2A0F35] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-all hover:border-[#B98CCA] hover:bg-[#F4ECF7]">
      <button
        type="button"
        data-ddi-img-idx="${currentCoverIndex}"
        class="relative block h-36 sm:h-44 w-full overflow-hidden bg-[#2A0F35] cursor-pointer text-left"
      >
        <img
          src="${escapeHtml(cover.imgSrc)}"
          alt="${escapeHtml(cover.name)}"
          loading="lazy"
          referrerpolicy="no-referrer"
          data-ddi-cover-img="true"
          class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] p-3 text-center text-white">
          ${iconSvg('image', 'mb-1.5 h-6 w-6 text-[#FDE68A]')}
          <span class="line-clamp-2 text-[11px] font-bold">${escapeHtml(cover.name)}</span>
        </div>
        <span class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow backdrop-blur-xs tabular-nums">
          ${iconSvg('camera', 'h-3 w-3')}
          <span>สุ่ม 1/${currentImages.length} รูป</span>
        </span>
      </button>

      <div class="space-y-2 border-t border-[#D5B9E1] bg-[#E7D8EF]/85 p-2.5">
        <div class="flex min-w-0 items-center gap-2">
          <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B98CCA]/70 bg-gradient-to-br from-white to-[#F4ECF7] text-[#742B90] shadow-xs">
            ${iconSvg('image', 'h-3.5 w-3.5')}
          </span>
          <div class="min-w-0 flex-1">
            <div class="truncate text-xs font-bold text-[#2A0F35]" title="${escapeHtml(cover.name)}">
              ${escapeHtml(cover.name)}
            </div>
            <div class="truncate text-[10px] font-semibold text-[#431853]/85" title="${escapeHtml(currentFolderTitle)}">
              ${escapeHtml(currentFolderTitle)} · ${currentImages.length} รูป
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            data-ddi-img-idx="${currentCoverIndex}"
            class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#B98CCA] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#431853] shadow-xs transition hover:bg-[#FAF6FB] cursor-pointer"
          >
            ${iconSvg('maximize-2', 'h-3 w-3 text-[#742B90]')}
            <span>ขยายภาพ</span>
          </button>
          <a
            href="${escapeHtml(cover.linkUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#814297] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#742B90]"
          >
            <span>เปิดไฟล์ ↗</span>
          </a>
        </div>
      </div>
    </div>`;

    const imgEl = imagesPanel.querySelector('[data-ddi-cover-img]');
    imgEl?.addEventListener('error', () => {
      imgEl.style.display = 'none';
      const fallback = imgEl.nextElementSibling;
      if (fallback) {
        fallback.classList.remove('hidden');
        fallback.classList.add('flex');
      }
    });

    imagesPanel.classList.remove('hidden');
  };

  const renderImages = (images, driveUrl) => {
    if (imagesTitle) {
      imagesTitle.textContent = `🖼️ ภาพหลักฐาน (${images.length} รูป)`;
    }
    if (!imagesPanel || !imagesEmpty) return;

    if (images.length === 0) {
      currentImages = [];
      currentCoverIndex = 0;
      imagesPanel.classList.add('hidden');
      imagesEmpty.classList.remove('hidden');
      return;
    }

    currentImages = images.map((img) => ({
      imgSrc: safeUrl(img.thumbnailUrl || img.url, driveUrl),
      name: img.name,
      linkUrl: safeUrl(img.url || driveUrl, driveUrl),
    }));
    currentCoverIndex = Math.floor(Math.random() * currentImages.length);

    imagesEmpty.classList.add('hidden');
    renderSelectedCoverCard();
  };

  randomizeCoverBtn?.addEventListener('click', () => {
    if (currentImages.length <= 1) {
      if (currentImages.length === 1) renderSelectedCoverCard();
      return;
    }
    let nextIdx = currentCoverIndex;
    while (nextIdx === currentCoverIndex) {
      nextIdx = Math.floor(Math.random() * currentImages.length);
    }
    currentCoverIndex = nextIdx;
    renderSelectedCoverCard();
  });

  imagesPanel?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ddi-img-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.ddiImgIdx);
    const item = currentImages[idx];
    if (item) {
      openLightbox(item.imgSrc, item.name, item.linkUrl);
    }
  });

  const loadSelectedFolder = async () => {
    const folder = FOLDERS[selectedIndex];
    if (!folder) return;

    const currentGen = ++loadGeneration;
    currentFolderTitle = folder.title;
    const docDriveUrl = `https://drive.google.com/drive/folders/${encodeURIComponent(folder.docFolderId)}`;
    const imgDriveUrl = `https://drive.google.com/drive/folders/${encodeURIComponent(folder.imgFolderId)}`;

    if (headingEl) headingEl.textContent = folder.title;
    if (openDocDriveBtn) openDocDriveBtn.href = docDriveUrl;
    if (openImgDriveBtn) openImgDriveBtn.href = imgDriveUrl;

    contentWrapper?.classList.add('hidden');
    if (statusBox) {
      statusBox.classList.remove('hidden');
      statusBox.textContent = `กำลังโหลดรายการเอกสารและภาพหลักฐานใน "${folder.title}"...`;
    }

    try {
      const apiUrl = getActiveAppsScriptApiUrl(options?.overrideApiUrl);
      const separator = apiUrl.includes('?') ? '&' : '?';
      const data = await fetchWithTimeout(`${apiUrl}${separator}_t=${Date.now()}`, 15000);

      if (!data || data.success === false || data.error) {
        throw new Error(data?.error || 'Apps Script error');
      }

      if (currentGen !== loadGeneration || !host.isConnected) return;

      let mappedDocs = [];
      let mappedImgs = [];

      if (Array.isArray(data.docCategories) || Array.isArray(data.photoFolders)) {
        const docCat =
          (data.docCategories || []).find((c) => c.folderUrl && c.folderUrl.includes(folder.docFolderId)) ||
          (data.docCategories || [])[selectedIndex];
        const photoFolder =
          (data.photoFolders || []).find((p) => p.folderUrl && p.folderUrl.includes(folder.imgFolderId)) ||
          (data.photoFolders || [])[selectedIndex];

        mappedDocs = (docCat?.files || []).map((f) => ({
          name: f.name || 'เอกสารไม่ระบุชื่อ',
          type: f.mimeType || f.type || 'FILE',
          createdDate: f.lastUpdated || f.createdDate || '-',
          status: f.size || 'บันทึกแล้ว',
          url: f.url || docDriveUrl,
        }));

        mappedImgs = (photoFolder?.photos || []).map((img) => ({
          name: img.name || 'ภาพหลักฐาน',
          thumbnailUrl: img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url,
          url: img.driveUrl || img.fullUrl || img.url || imgDriveUrl,
        }));
      }

      renderDocs(mappedDocs, docDriveUrl);
      renderImages(mappedImgs, imgDriveUrl);
      statusBox?.classList.add('hidden');
      contentWrapper?.classList.remove('hidden');
    } catch {
      if (currentGen !== loadGeneration || !host.isConnected) return;

      renderDocs([], docDriveUrl);
      renderImages([], imgDriveUrl);
      statusBox?.classList.add('hidden');
      contentWrapper?.classList.remove('hidden');
    }
  };

  selectEl?.addEventListener('change', () => {
    const nextIdx = Number(selectEl.value);
    if (!Number.isNaN(nextIdx) && nextIdx >= 0 && nextIdx < FOLDERS.length) {
      selectedIndex = nextIdx;
      onSelectChange(nextIdx);
      void loadSelectedFolder();
    }
  });

  void loadSelectedFolder();
}

async function fetchWithTimeout(url, timeoutMs = 15000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    return await res.json();
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

export function mountDriveDocsImagesView(host, actions) {
  const urlMeta = actions?.getUrlParams?.() || {};
  let activeTab = urlMeta.driveTab === 'part2' ? 'part2' : 'part1';
  const initialQuery = String(urlMeta.searchQuery || '');
  const overrideApiUrl = String(urlMeta.apiUrl || '');
  let pendingFolderIndex =
    typeof urlMeta.folderIndex === 'number' && !Number.isNaN(urlMeta.folderIndex)
      ? urlMeta.folderIndex
      : null;
  let pendingFolderId = String(urlMeta.folderId || '');
  let allDocCategories = [];
  let flattenedDocs = [];
  let allPhotoFolders = [];
  let syncErrorNotice = '';
  const currentRandomIndices = {};
  let autoSyncTimer = null;
  let isSyncing = false;
  let lightboxPhotos = [];
  let lightboxCurrentIndex = 0;

  host.innerHTML = `<div class="max-w-5xl mx-auto rounded-2xl border border-[#D5B9E1] bg-white p-5 sm:p-7 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] space-y-5">
    <!-- Top Header / Real-time Sync Controls & Tabs (NSSC Purple Theme) -->
    <div class="rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] px-4 py-3.5">
      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div class="flex items-center gap-3 min-w-0">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#742B90] to-[#9A5DAE] text-[#FDE68A] shadow-xs">
            ${iconSvg('folder-sync', 'h-5 w-5')}
          </span>
          <div class="min-w-0">
            <h2 class="font-display truncate text-base sm:text-lg font-bold text-[#431853]">
              ระบบทะเบียนเอกสารและคลังภาพหลักฐาน
            </h2>
            <p class="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#6B4A7A]">
              <span class="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <span class="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Real-time Sync
              </span>
              <span aria-hidden="true">•</span>
              <span data-ddi-last-sync>รอการเชื่อมต่อฐานข้อมูล...</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <label class="inline-flex items-center gap-2 rounded-lg border border-[#D5B9E1] bg-white px-3 py-1.5 cursor-pointer select-none shadow-2xs">
            <span class="relative inline-flex items-center">
              <input type="checkbox" data-ddi-auto-sync class="sr-only peer" checked />
              <span class="w-9 h-5 bg-[#D5B9E1] rounded-full peer peer-checked:bg-[#742B90] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></span>
            </span>
            <span class="text-xs font-semibold text-[#431853]">อัปเดตอัตโนมัติ (ทุก 60 วิ)</span>
          </label>

          <button
            type="button"
            data-ddi-manual-sync
            class="inline-flex items-center gap-1.5 rounded-xl bg-[#814297] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#742B90] cursor-pointer"
          >
            <span data-ddi-sync-icon class="inline-flex">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
            <span>ซิงค์ทันที</span>
          </button>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap gap-2 border-t border-[#E7D8EF] pt-3">
        <button
          type="button"
          data-ddi-tab="part1"
          class="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer bg-gradient-to-r from-[#742B90] to-[#9A5DAE] text-white shadow-xs"
        >
          ${iconSvg('file-spreadsheet', 'h-4 w-4')}
          <span>ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)</span>
        </button>
        <button
          type="button"
          data-ddi-tab="part2"
          class="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer border border-[#D5B9E1] bg-white text-[#431853] hover:bg-[#F4ECF7]"
        >
          ${iconSvg('images', 'h-4 w-4')}
          <span>ส่วนที่ 2: คลังภาพหลักฐานตามโฟลเดอร์ (Config2)</span>
        </button>
      </div>
    </div>

    <!-- ==================== PART 1: DOCUMENTS TABLE ==================== -->
    <section data-ddi-panel="part1" class="space-y-4">
      <div class="rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] p-3.5 flex flex-col sm:flex-row gap-2.5 justify-between items-center">
        <div class="relative w-full sm:w-80">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#814297]">
            ${iconSvg('search', 'h-4 w-4')}
          </span>
          <input
            type="text"
            data-ddi-doc-search
            placeholder="ค้นหาชื่อไฟล์เอกสาร..."
            class="w-full rounded-lg border border-[#D5B9E1] bg-white pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#2A0F35] placeholder:text-[#6B4A7A]/60 focus:border-[#742B90] focus:outline-none focus:ring-2 focus:ring-[#742B90]/20"
          />
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select
            data-ddi-doc-cat
            class="w-full sm:w-64 rounded-lg border border-[#D5B9E1] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#431853] focus:border-[#742B90] focus:outline-none focus:ring-2 focus:ring-[#742B90]/20 cursor-pointer"
          >
            <option value="ALL">แสดงทุกหมวดหมู่</option>
          </select>
          <span
            data-ddi-doc-total
            class="whitespace-nowrap rounded-lg border border-[#D5B9E1] bg-white px-3 py-2 text-xs font-bold text-[#431853] tabular-nums"
          >
            0 รายการ
          </span>
        </div>
      </div>

      <div class="overflow-hidden rounded-2xl border-[1.5px] border-[#B98CCA] bg-white shadow-[0_4px_20px_-2px_rgba(116,43,144,0.08)]">
        <div class="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7] px-4 py-3 text-white">
          <div>
            <h3 class="font-display text-sm sm:text-base font-bold text-white">
              📄 ส่วนที่ 1: ทะเบียนรายการไฟล์เอกสาร (Config1)
            </h3>
            <p class="text-[11px] text-[#F3E8FF]">ซิงค์รายชื่อไฟล์จริงจากโฟลเดอร์ Google Drive อัตโนมัติ</p>
          </div>
          <div class="ml-auto flex flex-wrap items-center gap-2">
            <span class="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A]">
              Google Drive Documents
            </span>
            <button
              type="button"
              data-ddi-manual-sync
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#814297] px-3.5 py-2 text-xs font-bold text-white shadow-xs ring-1 ring-white/25 transition hover:bg-[#742B90] cursor-pointer"
            >
              <span data-ddi-sync-icon class="inline-flex">${iconSvg('refresh-cw', 'h-3.5 w-3.5')}</span>
              <span>ซิงค์ทันที</span>
            </button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-[#D5B9E1] bg-[#F4ECF7]/85 text-xs font-bold text-[#431853]">
                <th class="py-3 px-3.5 w-14 text-center">ลำดับ</th>
                <th class="py-3 px-3.5 w-1/4">หมวดหมู่ข้อมูล (Config1)</th>
                <th class="py-3 px-3.5">ชื่อไฟล์เอกสาร</th>
                <th class="py-3 px-3.5 w-36">ประเภท / ขนาด</th>
                <th class="py-3 px-3.5 w-40">วันที่แก้ไขล่าสุด</th>
                <th class="py-3 px-3.5 w-32 text-center">เปิดดูเอกสาร</th>
              </tr>
            </thead>
            <tbody data-ddi-doc-tbody class="divide-y divide-[#E7D8EF] text-sm">
              <tr>
                <td colspan="6" class="py-12 text-center text-sm font-medium text-[#6B4A7A]">
                  กำลังดึงข้อมูลไฟล์เอกสารจริงจาก Google Drive...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ==================== PART 2: PHOTO GALLERY BY FOLDER ==================== -->
    <section data-ddi-panel="part2" class="hidden space-y-4">
      <div class="rounded-xl border border-[#E7D8EF] bg-[#FAF6FB] p-3.5 flex flex-col sm:flex-row gap-2.5 justify-between items-center">
        <div class="relative w-full sm:w-80">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#814297]">
            ${iconSvg('search', 'h-4 w-4')}
          </span>
          <input
            type="text"
            data-ddi-photo-search
            placeholder="ค้นหาชื่อหมวดหมู่ภาพ..."
            class="w-full rounded-lg border border-[#D5B9E1] bg-white pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#2A0F35] placeholder:text-[#6B4A7A]/60 focus:border-[#742B90] focus:outline-none focus:ring-2 focus:ring-[#742B90]/20"
          />
        </div>
        <div class="flex items-center gap-2">
          <span
            data-ddi-photo-count
            class="rounded-lg border border-[#D5B9E1] bg-white px-3 py-2 text-xs font-bold text-[#431853] tabular-nums"
          >
            0 โฟลเดอร์
          </span>
        </div>
      </div>

      <div data-ddi-photo-grid class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div class="col-span-full py-12 text-center text-sm font-medium text-[#6B4A7A] rounded-2xl border border-[#D5B9E1] bg-[#FAF6FB]">
          กำลังดึงข้อมูลรูปภาพจริงจากโฟลเดอร์ Google Drive...
        </div>
      </div>
    </section>
  </div>

  <!-- ==================== MODAL: VIEW ALL PHOTOS IN FOLDER ==================== -->
  <div
    data-ddi-gallery-modal
    class="fixed inset-0 z-40 hidden bg-[#2A0F35]/75 backdrop-blur-xs items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
  >
    <div class="bg-white rounded-2xl border border-[#B98CCA] max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-[#E7D8EF] flex items-center justify-between gap-3 bg-[#FAF6FB]">
        <div class="min-w-0">
          <h3 data-ddi-modal-title class="font-display text-base sm:text-lg font-bold text-[#431853] truncate">
            ชื่อโฟลเดอร์
          </h3>
          <p data-ddi-modal-subtitle class="text-xs text-[#6B4A7A] mt-0.5">
            จำนวนภาพทั้งหมด 0 รูป
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <a
            data-ddi-modal-drive
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3 py-2 text-xs font-bold text-[#2A0F35] shadow-xs transition hover:bg-[#F59E0B]"
          >
            ${iconSvg('external-link', 'w-3.5 h-3.5')}
            <span>เปิดใน Drive</span>
          </a>
          <button
            type="button"
            data-ddi-modal-close
            class="p-2 text-[#6B4A7A] hover:text-[#431853] hover:bg-[#E7D8EF] rounded-lg transition cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            ${iconSvg('x', 'w-5 h-5')}
          </button>
        </div>
      </div>
      <div data-ddi-modal-photos class="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 bg-[#FAF6FB]/60 flex-1"></div>
    </div>
  </div>

  <!-- ==================== FULLSCREEN LIGHTBOX ==================== -->
  <div
    data-ddi-v2-lightbox
    class="fixed inset-0 z-50 hidden bg-black/95 flex-col justify-between select-none"
    role="dialog"
    aria-modal="true"
  >
    <div class="flex items-center justify-between px-5 py-4 text-white bg-gradient-to-b from-black/70 to-transparent z-10">
      <div class="min-w-0 pr-4">
        <p data-ddi-lb-title class="text-sm font-semibold truncate">ชื่อรูปภาพ</p>
        <p data-ddi-lb-counter class="text-xs text-[#FDE68A] tabular-nums">1 / 1</p>
      </div>
      <div class="flex items-center gap-2.5 shrink-0">
        <a
          data-ddi-lb-drive
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          class="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition"
          title="เปิดไฟล์ต้นฉบับใน Google Drive"
        >
          ${iconSvg('external-link', 'w-5 h-5')}
        </a>
        <button
          type="button"
          data-ddi-lb-close
          class="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer"
          title="ปิดเต็มจอ (Esc)"
        >
          ${iconSvg('x', 'w-6 h-6')}
        </button>
      </div>
    </div>

    <div class="relative flex-1 flex items-center justify-center p-4 overflow-hidden">
      <button
        type="button"
        data-ddi-lb-prev
        class="absolute left-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition backdrop-blur-xs z-10 cursor-pointer"
        aria-label="ภาพก่อนหน้า"
      >
        ${iconSvg('chevron-left', 'w-7 h-7')}
      </button>

      <img
        data-ddi-lb-img
        src=""
        alt="Preview"
        referrerpolicy="no-referrer"
        class="max-h-[80vh] max-w-[90vw] object-contain rounded-xl shadow-2xl transition-opacity duration-200"
      />

      <button
        type="button"
        data-ddi-lb-next
        class="absolute right-4 p-3 rounded-full bg-white/15 hover:bg-[#742B90] text-white transition backdrop-blur-xs z-10 cursor-pointer"
        aria-label="ภาพถัดไป"
      >
        ${iconSvg('chevron-right', 'w-7 h-7')}
      </button>
    </div>

    <div class="text-center py-3 px-4 text-xs text-white/70 bg-gradient-to-t from-black/70 to-transparent">
      ใช้ปุ่มลูกศรซ้าย/ขวา บนคีย์บอร์ดเพื่อเลื่อนดูภาพ หรือกด ESC เพื่อออก
    </div>
  </div>`;

  const lastSyncEl = host.querySelector('[data-ddi-last-sync]');
  const autoSyncToggle = host.querySelector('[data-ddi-auto-sync]');
  const manualSyncBtns = host.querySelectorAll('[data-ddi-manual-sync]');
  const syncIconEls = host.querySelectorAll('[data-ddi-sync-icon]');
  const tabBtns = host.querySelectorAll('[data-ddi-tab]');
  const panelPart1 = host.querySelector('[data-ddi-panel="part1"]');
  const panelPart2 = host.querySelector('[data-ddi-panel="part2"]');

  const docSearchInput = host.querySelector('[data-ddi-doc-search]');
  const docCatSelect = host.querySelector('[data-ddi-doc-cat]');
  const docTotalBadge = host.querySelector('[data-ddi-doc-total]');
  const docTbody = host.querySelector('[data-ddi-doc-tbody]');

  const photoSearchInput = host.querySelector('[data-ddi-photo-search]');
  const photoCountBadge = host.querySelector('[data-ddi-photo-count]');
  const photoGrid = host.querySelector('[data-ddi-photo-grid]');

  const galleryModal = host.querySelector('[data-ddi-gallery-modal]');
  const modalTitle = host.querySelector('[data-ddi-modal-title]');
  const modalSubtitle = host.querySelector('[data-ddi-modal-subtitle]');
  const modalDriveLink = host.querySelector('[data-ddi-modal-drive]');
  const modalCloseBtn = host.querySelector('[data-ddi-modal-close]');
  const modalPhotosGrid = host.querySelector('[data-ddi-modal-photos]');

  const lightboxModal = host.querySelector('[data-ddi-v2-lightbox]');
  const lbTitle = host.querySelector('[data-ddi-lb-title]');
  const lbCounter = host.querySelector('[data-ddi-lb-counter]');
  const lbDriveLink = host.querySelector('[data-ddi-lb-drive]');
  const lbCloseBtn = host.querySelector('[data-ddi-lb-close]');
  const lbPrevBtn = host.querySelector('[data-ddi-lb-prev]');
  const lbNextBtn = host.querySelector('[data-ddi-lb-next]');
  const lbImg = host.querySelector('[data-ddi-lb-img]');

  const switchTab = (tabName) => {
    activeTab = tabName === 'part2' ? 'part2' : 'part1';
    tabBtns.forEach((btn) => {
      const isSelected = btn.getAttribute('data-ddi-tab') === activeTab;
      btn.className = isSelected
        ? 'inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer bg-gradient-to-r from-[#742B90] to-[#9A5DAE] text-white shadow-xs'
        : 'inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer border border-[#D5B9E1] bg-white text-[#431853] hover:bg-[#F4ECF7]';
    });
    if (activeTab === 'part1') {
      panelPart1?.classList.remove('hidden');
      panelPart2?.classList.add('hidden');
    } else {
      panelPart2?.classList.remove('hidden');
      panelPart1?.classList.add('hidden');
    }
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-ddi-tab'));
    });
  });

  const populateCategoryDropdown = () => {
    if (!docCatSelect) return;
    const currentVal = docCatSelect.value || 'ALL';
    docCatSelect.innerHTML = `<option value="ALL">แสดงทุกหมวดหมู่ข้อมูล (${allDocCategories.length} หมวด)</option>`;
    allDocCategories.forEach((cat, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${cat.categoryName} (${cat.fileCount} ไฟล์)`;
      docCatSelect.appendChild(opt);
    });
    if (currentVal !== 'ALL' && allDocCategories[Number(currentVal)]) {
      docCatSelect.value = currentVal;
    }
  };

  const prepareFlattenedDocs = () => {
    flattenedDocs = [];
    allDocCategories.forEach((cat, catIdx) => {
      if (cat.files && cat.files.length > 0) {
        cat.files.forEach((file) => {
          flattenedDocs.push({
            catIdx,
            categoryName: cat.categoryName,
            folderName: cat.folderName,
            folderUrl: cat.folderUrl,
            fileName: file.name,
            mimeType: file.mimeType || 'FILE',
            size: file.size || '-',
            lastUpdated: file.lastUpdated || '-',
            fileUrl: safeUrl(file.url || cat.folderUrl, cat.folderUrl || '#'),
          });
        });
      }
    });
  };

  const renderDocumentsTable = (rows) => {
    if (!docTbody) return;
    if (rows.length === 0) {
      const emptyMsg =
        flattenedDocs.length === 0
          ? syncErrorNotice || 'ยังไม่มีไฟล์เอกสารในโฟลเดอร์ที่ซิงค์'
          : 'ไม่พบรายการไฟล์เอกสารที่ตรงกับเงื่อนไขการค้นหา';
      docTbody.innerHTML = `<tr>
        <td colspan="6" class="py-10 text-center text-sm font-medium text-[#6B4A7A]">
          ${escapeHtml(emptyMsg)}
        </td>
      </tr>`;
      return;
    }

    docTbody.innerHTML = rows
      .map(
        (row, index) => `<tr class="hover:bg-[#FAF6FB] transition-colors">
        <td class="py-3.5 px-3.5 text-center font-mono text-xs font-bold text-[#742B90] tabular-nums">${index + 1}</td>
        <td class="py-3.5 px-3.5">
          <div class="font-bold text-[#2A0F35]">${escapeHtml(row.categoryName)}</div>
          <div class="text-xs text-[#6B4A7A] truncate max-w-[200px]" title="${escapeHtml(row.folderName)}">
            โฟลเดอร์: ${escapeHtml(row.folderName)}
          </div>
        </td>
        <td class="py-3.5 px-3.5">
          <a href="${escapeHtml(row.fileUrl)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#742B90] hover:text-[#431853] hover:underline flex items-center gap-2">
            <span class="shrink-0 text-[#814297]">${iconSvg('file-check-2', 'w-4 h-4')}</span>
            <span class="line-clamp-2">${escapeHtml(row.fileName)}</span>
          </a>
        </td>
        <td class="py-3.5 px-3.5">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4ECF7] text-[#431853] border border-[#D5B9E1]">
            ${escapeHtml(row.mimeType)}
          </span>
          <div class="text-[11px] text-[#6B4A7A] mt-0.5">${escapeHtml(row.size)}</div>
        </td>
        <td class="py-3.5 px-3.5 text-[#431853] text-xs whitespace-nowrap tabular-nums">
          ${escapeHtml(row.lastUpdated)}
        </td>
        <td class="py-3.5 px-3.5 text-center">
          <a href="${escapeHtml(row.fileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg bg-[#814297] hover:bg-[#742B90] text-white text-xs font-bold px-3 py-1.5 transition shadow-xs">
            <span>เปิดเอกสาร</span>
            ${iconSvg('external-link', 'w-3 h-3')}
          </a>
        </td>
      </tr>`
      )
      .join('');
  };

  const filterDocumentsTable = () => {
    const keyword = (docSearchInput?.value || '').toLowerCase().trim();
    const catFilter = docCatSelect?.value || 'ALL';

    const filtered = flattenedDocs.filter((item) => {
      const matchCat = catFilter === 'ALL' || String(item.catIdx) === catFilter;
      const matchKey =
        !keyword ||
        item.fileName.toLowerCase().includes(keyword) ||
        item.categoryName.toLowerCase().includes(keyword) ||
        item.mimeType.toLowerCase().includes(keyword);
      return matchCat && matchKey;
    });

    if (docTotalBadge) {
      docTotalBadge.textContent = `${filtered.length} รายการ`;
    }
    renderDocumentsTable(filtered);
  };

  const renderPhotoCards = (folders) => {
    if (!photoGrid) return;
    if (folders.length === 0) {
      const emptyMsg =
        allPhotoFolders.length === 0
          ? syncErrorNotice || 'ยังไม่มีโฟลเดอร์ภาพหลักฐานที่ซิงค์'
          : 'ไม่พบโฟลเดอร์รูปภาพที่ค้นหา';
      photoGrid.innerHTML = `<div class="col-span-full py-10 text-center text-sm font-medium text-[#6B4A7A] bg-[#FAF6FB] rounded-2xl border border-[#D5B9E1]">
        ${escapeHtml(emptyMsg)}
      </div>`;
      return;
    }

    photoGrid.innerHTML = folders
      .map((folder) => {
        const idx = folder.originalIdx;
        const hasPhotos = folder.photos && folder.photos.length > 0;
        const randIdx = currentRandomIndices[idx] || 0;
        const activePhoto = hasPhotos ? folder.photos[randIdx] || folder.photos[0] : null;

        return `<div class="overflow-hidden rounded-2xl border border-[#D5B9E1] bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] flex flex-col justify-between transition hover:border-[#B98CCA] hover:shadow-[0_4px_20px_-2px_rgba(116,43,144,0.12)]">
          <div class="bg-gradient-to-r from-[#742B90] via-[#8D4AA2] to-[#A56AB7] px-4 py-3 text-white flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h3 class="font-display font-bold text-white text-sm sm:text-base line-clamp-1" title="${escapeHtml(folder.categoryName)}">
                ${escapeHtml(folder.categoryName)}
              </h3>
              <p class="text-xs text-[#F3E8FF] truncate mt-0.5" title="${escapeHtml(folder.folderName)}">
                📁 ${escapeHtml(folder.folderName)}
              </p>
            </div>
            <span class="shrink-0 inline-flex items-center gap-1 bg-white/15 border border-white/25 text-[#FDE68A] text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">
              📷 ${folder.photoCount} รูป
            </span>
          </div>

          <div class="relative aspect-[16/10] bg-[#2A0F35] flex items-center justify-center overflow-hidden group">
            ${
              hasPhotos && activePhoto
                ? `<img
                  data-ddi-card-img="${idx}"
                  data-ddi-open-lb="${idx}:${randIdx}"
                  src="${escapeHtml(activePhoto.thumbUrl)}"
                  alt="${escapeHtml(activePhoto.name)}"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  class="w-full h-full object-cover cursor-zoom-in group-hover:scale-105 transition-transform duration-300"
                />
                <div class="hidden h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B2072] via-[#742B90] to-[#4338CA] p-3 text-center text-white pointer-events-none">
                  ${iconSvg('image', 'mb-1.5 h-6 w-6 text-[#FDE68A]')}
                  <span class="line-clamp-2 text-[11px] font-bold">${escapeHtml(activePhoto.name)}</span>
                </div>
                <div class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors pointer-events-none flex items-center justify-center">
                  <span class="opacity-0 group-hover:opacity-100 bg-black/75 text-[#FDE68A] text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-xs transition-opacity flex items-center gap-1.5">
                    ${iconSvg('maximize-2', 'w-3.5 h-3.5')}
                    <span>คลิกเพื่อขยายเต็มจอ</span>
                  </span>
                </div>
                <div data-ddi-card-caption="${idx}" class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 py-2 text-white text-xs truncate pointer-events-none">
                  ${escapeHtml(activePhoto.name)}
                </div>`
                : `<div class="text-center p-4 text-[#F3E8FF]/70">
                  ${iconSvg('image-off', 'w-8 h-8 mx-auto mb-1 opacity-75')}
                  <p class="text-xs">${escapeHtml(folder.status === 'ปกติ' ? 'ยังไม่มีไฟล์รูปภาพในโฟลเดอร์นี้' : folder.status || 'ยังไม่มีไฟล์รูปภาพในโฟลเดอร์นี้')}</p>
                </div>`
            }
          </div>

          <div class="p-3 bg-[#FAF6FB] border-t border-[#E7D8EF] grid grid-cols-2 gap-2">
            <button
              type="button"
              data-ddi-shuffle="${idx}"
              ${!hasPhotos || folder.photoCount <= 1 ? 'disabled' : ''}
              class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                hasPhotos && folder.photoCount > 1
                  ? 'bg-white hover:bg-[#F4ECF7] text-[#431853] border-[#B98CCA] cursor-pointer shadow-2xs'
                  : 'bg-[#F4ECF7]/60 text-[#6B4A7A]/50 border-[#E7D8EF] cursor-not-allowed'
              }"
            >
              <span>🔀 สุ่มรูปใหม่</span>
            </button>

            <button
              type="button"
              data-ddi-gallery="${idx}"
              ${!hasPhotos ? 'disabled' : ''}
              class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                hasPhotos
                  ? 'bg-[#814297] hover:bg-[#742B90] text-white cursor-pointer shadow-2xs'
                  : 'bg-[#E7D8EF] text-[#6B4A7A]/60 cursor-not-allowed'
              }"
            >
              <span>🖼️ ดูรูปทั้งหมด (${folder.photoCount})</span>
            </button>
          </div>
        </div>`;
      })
      .join('');

    photoGrid.querySelectorAll('[data-ddi-card-img]').forEach((imgEl) => {
      imgEl.addEventListener('error', () => {
        imgEl.style.display = 'none';
        const fallback = imgEl.nextElementSibling;
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.classList.add('flex');
        }
      });
    });
  };

  const filterPhotoFolders = () => {
    const keyword = (photoSearchInput?.value || '').toLowerCase().trim();
    const filtered = allPhotoFolders
      .map((folder, originalIdx) => ({ ...folder, originalIdx }))
      .filter(
        (f) =>
          !keyword ||
          f.categoryName.toLowerCase().includes(keyword) ||
          f.folderName.toLowerCase().includes(keyword)
      );

    if (photoCountBadge) {
      photoCountBadge.textContent = `${filtered.length} โฟลเดอร์`;
    }
    renderPhotoCards(filtered);
  };

  const shuffleFolderPhoto = (folderIdx) => {
    const folder = allPhotoFolders[folderIdx];
    if (!folder || !folder.photos || folder.photos.length <= 1) return;

    const currentIdx = currentRandomIndices[folderIdx] || 0;
    let nextIdx = currentIdx;
    while (nextIdx === currentIdx) {
      nextIdx = Math.floor(Math.random() * folder.photos.length);
    }
    currentRandomIndices[folderIdx] = nextIdx;

    const newPhoto = folder.photos[nextIdx];
    const imgEl = host.querySelector(`[data-ddi-card-img="${folderIdx}"]`);
    const capEl = host.querySelector(`[data-ddi-card-caption="${folderIdx}"]`);

    if (imgEl && newPhoto) {
      imgEl.style.display = '';
      const fallback = imgEl.nextElementSibling;
      if (fallback) {
        fallback.classList.add('hidden');
        fallback.classList.remove('flex');
      }
      imgEl.style.opacity = '0.4';
      imgEl.src = newPhoto.thumbUrl;
      imgEl.alt = newPhoto.name;
      imgEl.setAttribute('data-ddi-open-lb', `${folderIdx}:${nextIdx}`);
      imgEl.onload = () => {
        imgEl.style.opacity = '1';
      };
    }
    if (capEl && newPhoto) {
      capEl.textContent = newPhoto.name;
    }
  };

  const updateLightboxView = () => {
    if (!lightboxPhotos.length) return;
    const photo = lightboxPhotos[lightboxCurrentIndex];
    if (!photo) return;
    if (lbImg) {
      lbImg.style.opacity = '0.5';
      lbImg.src = safeUrl(photo.fullUrl || photo.thumbUrl, '#');
      lbImg.onload = () => {
        lbImg.style.opacity = '1';
      };
    }
    if (lbTitle) lbTitle.textContent = photo.name;
    if (lbCounter) lbCounter.textContent = `ภาพที่ ${lightboxCurrentIndex + 1} จาก ${lightboxPhotos.length}`;
    if (lbDriveLink) lbDriveLink.href = safeUrl(photo.driveUrl || photo.fullUrl, '#');
    if (lbPrevBtn) lbPrevBtn.style.display = lightboxPhotos.length > 1 ? 'block' : 'none';
    if (lbNextBtn) lbNextBtn.style.display = lightboxPhotos.length > 1 ? 'block' : 'none';
  };

  const openLightboxFromFolder = (folderIdx, photoIdx) => {
    const folder = allPhotoFolders[folderIdx];
    if (!folder || !folder.photos || folder.photos.length === 0) return;
    lightboxPhotos = folder.photos;
    lightboxCurrentIndex = Math.max(0, Math.min(photoIdx, folder.photos.length - 1));
    updateLightboxView();
    lightboxModal?.classList.remove('hidden');
    lightboxModal?.classList.add('flex');
  };

  const navigateLightbox = (step) => {
    if (lightboxPhotos.length <= 1) return;
    lightboxCurrentIndex = (lightboxCurrentIndex + step + lightboxPhotos.length) % lightboxPhotos.length;
    updateLightboxView();
  };

  const closeLightbox = () => {
    lightboxModal?.classList.add('hidden');
    lightboxModal?.classList.remove('flex');
    if (lbImg) lbImg.src = '';
  };

  const openFolderGalleryModal = (folderIdx) => {
    const folder = allPhotoFolders[folderIdx];
    if (!folder || !folder.photos || folder.photos.length === 0) return;
    if (modalTitle) modalTitle.textContent = folder.categoryName;
    if (modalSubtitle) {
      modalSubtitle.textContent = `โฟลเดอร์: ${folder.folderName} • จำนวนทั้งหมด ${folder.photoCount} รูป (คลิกที่ภาพเพื่อขยายเต็มจอ)`;
    }
    if (modalDriveLink) modalDriveLink.href = safeUrl(folder.folderUrl, '#');
    if (modalPhotosGrid) {
      modalPhotosGrid.innerHTML = folder.photos
        .map(
          (photo, pIdx) => `<button
          type="button"
          data-ddi-open-lb="${folderIdx}:${pIdx}"
          class="group relative aspect-square bg-white rounded-xl overflow-hidden border border-[#D5B9E1] shadow-2xs cursor-zoom-in text-left"
        >
          <img
            src="${escapeHtml(photo.thumbUrl)}"
            alt="${escapeHtml(photo.name)}"
            referrerpolicy="no-referrer"
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white text-[11px] truncate opacity-90 group-hover:opacity-100">
            ${escapeHtml(photo.name)}
          </div>
        </button>`
        )
        .join('');
    }
    galleryModal?.classList.remove('hidden');
    galleryModal?.classList.add('flex');
  };

  const closeFolderModal = () => {
    galleryModal?.classList.add('hidden');
    galleryModal?.classList.remove('flex');
  };

  docSearchInput?.addEventListener('input', filterDocumentsTable);
  docCatSelect?.addEventListener('change', filterDocumentsTable);
  photoSearchInput?.addEventListener('input', filterPhotoFolders);

  photoGrid?.addEventListener('click', (e) => {
    const shuffleBtn = e.target.closest('[data-ddi-shuffle]');
    if (shuffleBtn) {
      shuffleFolderPhoto(Number(shuffleBtn.getAttribute('data-ddi-shuffle')));
      return;
    }
    const galleryBtn = e.target.closest('[data-ddi-gallery]');
    if (galleryBtn) {
      openFolderGalleryModal(Number(galleryBtn.getAttribute('data-ddi-gallery')));
      return;
    }
    const lbTarget = e.target.closest('[data-ddi-open-lb]');
    if (lbTarget) {
      const [fIdx, pIdx] = String(lbTarget.getAttribute('data-ddi-open-lb')).split(':').map(Number);
      openLightboxFromFolder(fIdx, pIdx);
    }
  });

  modalPhotosGrid?.addEventListener('click', (e) => {
    const lbTarget = e.target.closest('[data-ddi-open-lb]');
    if (!lbTarget) return;
    const [fIdx, pIdx] = String(lbTarget.getAttribute('data-ddi-open-lb')).split(':').map(Number);
    openLightboxFromFolder(fIdx, pIdx);
  });

  modalCloseBtn?.addEventListener('click', closeFolderModal);
  galleryModal?.addEventListener('click', (e) => {
    if (e.target === galleryModal) closeFolderModal();
  });

  lbCloseBtn?.addEventListener('click', closeLightbox);
  lbPrevBtn?.addEventListener('click', () => navigateLightbox(-1));
  lbNextBtn?.addEventListener('click', () => navigateLightbox(1));
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  const onKeyDown = (e) => {
    if (!host.isConnected) {
      document.removeEventListener('keydown', onKeyDown);
      if (autoSyncTimer !== null) {
        window.clearInterval(autoSyncTimer);
        autoSyncTimer = null;
      }
      return;
    }
    if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    } else if (galleryModal && !galleryModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeFolderModal();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const applySyncedData = (docCategories, photoFolders, syncLabel) => {
    if (!host.isConnected) return;
    allDocCategories = docCategories;
    allPhotoFolders = photoFolders;

    allPhotoFolders.forEach((folder, idx) => {
      if (folder.photos && folder.photos.length > 0) {
        if (currentRandomIndices[idx] === undefined || currentRandomIndices[idx] >= folder.photos.length) {
          currentRandomIndices[idx] = Math.floor(Math.random() * folder.photos.length);
        }
      }
    });

    if (lastSyncEl) lastSyncEl.textContent = syncLabel;
    populateCategoryDropdown();

    if (
      (pendingFolderIndex !== null || pendingFolderId) &&
      (allDocCategories.length > 0 || allPhotoFolders.length > 0)
    ) {
      const folderCfg =
        pendingFolderIndex !== null && FOLDERS[pendingFolderIndex]
          ? FOLDERS[pendingFolderIndex]
          : null;
      const targetDocId = folderCfg?.docFolderId || pendingFolderId;
      const targetImgId = folderCfg?.imgFolderId || pendingFolderId;

      if (docCatSelect && allDocCategories.length > 0) {
        let matchedDocIdx = targetDocId
          ? allDocCategories.findIndex((c) => c.folderUrl && c.folderUrl.includes(targetDocId))
          : -1;
        if (matchedDocIdx < 0 && pendingFolderIndex !== null && allDocCategories[pendingFolderIndex]) {
          matchedDocIdx = pendingFolderIndex;
        }
        if (matchedDocIdx >= 0) {
          docCatSelect.value = String(matchedDocIdx);
        }
      }

      if (!initialQuery && photoSearchInput && !photoSearchInput.value && allPhotoFolders.length > 0) {
        let matchedPhotoFolder = targetImgId
          ? allPhotoFolders.find((p) => p.folderUrl && p.folderUrl.includes(targetImgId))
          : null;
        if (!matchedPhotoFolder && pendingFolderIndex !== null && allPhotoFolders[pendingFolderIndex]) {
          matchedPhotoFolder = allPhotoFolders[pendingFolderIndex];
        }
        if (matchedPhotoFolder?.categoryName) {
          photoSearchInput.value = matchedPhotoFolder.categoryName;
        }
      }

      pendingFolderIndex = null;
      pendingFolderId = '';
    }

    prepareFlattenedDocs();
    filterDocumentsTable();
    filterPhotoFolders();
  };

  const syncAllData = async () => {
    if (isSyncing || !host.isConnected) return;
    isSyncing = true;
    syncErrorNotice = '';
    syncIconEls.forEach((el) => el.classList.add('animate-spin'));
    manualSyncBtns.forEach((btn) => {
      btn.disabled = true;
      btn.classList.add('opacity-75');
    });

    const nowTime = new Date().toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const activeApiUrl = getActiveAppsScriptApiUrl(overrideApiUrl);
    const gasRun = window.google?.script?.run;
    if (gasRun && typeof gasRun.getDocumentsData === 'function' && typeof gasRun.getPhotosData === 'function') {
      try {
        const [docRes, photoRes] = await Promise.all([
          new Promise((resolve, reject) => {
            gasRun.withSuccessHandler(resolve).withFailureHandler(reject).getDocumentsData();
          }),
          new Promise((resolve, reject) => {
            gasRun.withSuccessHandler(resolve).withFailureHandler(reject).getPhotosData();
          }),
        ]);
        const docOk = Boolean(docRes?.success && Array.isArray(docRes.items));
        const photoOk = Boolean(photoRes?.success && Array.isArray(photoRes.items));
        const docItems = docOk ? docRes.items : [];
        const photoItems = photoOk ? photoRes.items : [];
        if (!docOk && !photoOk) {
          syncErrorNotice = docRes?.error || photoRes?.error || 'ไม่สามารถซิงค์ข้อมูลจาก Google Drive ได้ในขณะนี้';
          applySyncedData([], [], 'เกิดข้อผิดพลาดในการซิงค์ข้อมูล');
        } else {
          applySyncedData(docItems, photoItems, `อัปเดตข้อมูลจริงล่าสุด: ${docRes?.lastSync || nowTime}`);
        }
      } catch (err) {
        syncErrorNotice = err?.message || 'ไม่สามารถซิงค์ข้อมูลจาก Google Drive ได้ในขณะนี้';
        applySyncedData([], [], 'เกิดข้อผิดพลาดในการซิงค์ข้อมูล');
      } finally {
        isSyncing = false;
        syncIconEls.forEach((el) => el.classList.remove('animate-spin'));
        manualSyncBtns.forEach((btn) => {
          btn.disabled = false;
          btn.classList.remove('opacity-75');
        });
      }
      return;
    }

    try {
      const separator = activeApiUrl.includes('?') ? '&' : '?';
      const res = await fetchWithTimeout(`${activeApiUrl}${separator}_t=${Date.now()}`, 15000);

      if (!res || !res.success) {
        throw new Error(res ? res.error : 'ไม่สามารถอ่านข้อมูล JSON จาก API ได้');
      }

      const finalDocs = (Array.isArray(res.docCategories) ? res.docCategories : []).map((cat) => ({
        categoryName: cat.categoryName || '-',
        folderName: cat.folderName || cat.categoryName || '-',
        folderUrl: safeUrl(cat.folderUrl, '#'),
        fileCount: Number(cat.fileCount ?? cat.files?.length ?? 0),
        status: cat.status || 'ปกติ',
        files: (Array.isArray(cat.files) ? cat.files : []).map((file) => ({
          name: file.name || 'เอกสารไม่ระบุชื่อ',
          mimeType: file.mimeType || file.type || 'FILE',
          size: file.size || '-',
          lastUpdated: file.lastUpdated || file.createdDate || '-',
          url: safeUrl(file.url || cat.folderUrl, cat.folderUrl || '#'),
        })),
      }));

      const finalPhotos = (Array.isArray(res.photoFolders) ? res.photoFolders : []).map((folder) => ({
        categoryName: folder.categoryName || '-',
        folderName: folder.folderName || folder.categoryName || '-',
        folderUrl: safeUrl(folder.folderUrl, '#'),
        photoCount: Number(folder.photoCount ?? folder.photos?.length ?? 0),
        status: folder.status || 'ปกติ',
        photos: (Array.isArray(folder.photos) ? folder.photos : []).map((img) => ({
          name: img.name || 'ภาพหลักฐาน',
          thumbUrl: safeUrl(img.thumbUrl || img.thumbnailUrl || img.fullUrl || img.url, folder.folderUrl || '#'),
          fullUrl: safeUrl(img.fullUrl || img.url || img.thumbUrl || img.thumbnailUrl, folder.folderUrl || '#'),
          driveUrl: safeUrl(img.driveUrl || img.url || img.fullUrl || folder.folderUrl, folder.folderUrl || '#'),
        })),
      }));

      applySyncedData(
        finalDocs,
        finalPhotos,
        `อัปเดตข้อมูลจริงล่าสุด: ${res.lastSync || nowTime}`
      );
    } catch (err) {
      const msg = err?.message || 'ไม่สามารถดึงข้อมูลได้';
      syncErrorNotice = `ไม่สามารถดึงข้อมูลได้: ${msg}`;
      applySyncedData([], [], 'เกิดข้อผิดพลาดในการซิงค์ข้อมูล');
    } finally {
      isSyncing = false;
      syncIconEls.forEach((el) => el.classList.remove('animate-spin'));
      manualSyncBtns.forEach((btn) => {
        btn.disabled = false;
        btn.classList.remove('opacity-75');
      });
    }
  };

  const startAutoSync = () => {
    if (autoSyncTimer !== null) {
      window.clearInterval(autoSyncTimer);
      autoSyncTimer = null;
    }
    autoSyncTimer = window.setInterval(() => {
      if (!host.isConnected) {
        if (autoSyncTimer !== null) {
          window.clearInterval(autoSyncTimer);
          autoSyncTimer = null;
        }
        return;
      }
      if (autoSyncToggle?.checked && !isSyncing) {
        void syncAllData();
      }
    }, 60000);
  };

  autoSyncToggle?.addEventListener('change', () => {
    if (autoSyncToggle.checked) {
      startAutoSync();
    } else if (autoSyncTimer !== null) {
      window.clearInterval(autoSyncTimer);
      autoSyncTimer = null;
    }
  });

  manualSyncBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      void syncAllData();
    });
  });

  if (initialQuery) {
    if (docSearchInput) docSearchInput.value = initialQuery;
    if (photoSearchInput) photoSearchInput.value = initialQuery;
  }

  switchTab(activeTab);
  void syncAllData();
  startAutoSync();
}

export function mountDriveDocsImagesSection(sectionHost, topicId, actions) {
  const defaultIdx = TOPIC_TO_FOLDER_INDEX[topicId] ?? DEFAULT_FOLDER_INDEX;
  const initialIdx = topicSelectedIndexMap[topicId] ?? defaultIdx;

  mountDriveDocsImagesWidget(
    sectionHost,
    initialIdx,
    (nextIndex) => {
      topicSelectedIndexMap[topicId] = nextIndex;
    },
    {
      embedded: true,
      selectId: `ddi-folder-select-${topicId}`,
      overrideApiUrl: actions?.getUrlParams?.()?.apiUrl || '',
    }
  );
}

import { INITIAL_KM_STATE } from '../data/seedData.js';
import { generateAppsScriptCode, validateAppsScriptUrl } from '../utils/kmLogic.js';
import { generatePureHtmlGoogleSitesPage } from '../utils/pureHtmlExport.js';
import { buildAppUrl } from '../utils/urlParams.js';
import { escapeHtml, safeUrl } from './dom.js';
import { iconSvg } from './icons.js';

let gsBannerOverride = '';
let gsAvatarOverride = '';
let gsShowCodePreview = false;
let gsNotice = '';
let gsError = '';
let gsParamTarget = 'page:home';
let gsParamTab = 'part1';
let gsParamEmbed = true;
let gsParamIncludeApi = false;
let gsParamBaseUrl = '';

function downloadTextFile(fileName, content, mimeType = 'text/html;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mountGoogleSitesExportView(container, actions) {
  const initial = actions.getState();
  let driveFolderIdInput = initial.sync.driveFolderId || INITIAL_KM_STATE.sync.driveFolderId;
  let scriptUrlInput = initial.sync.appsScriptUrl || '';

  const buildHtmlOutput = (embedMode) => {
    const latest = actions.getState();
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return generatePureHtmlGoogleSitesPage(latest, {
      appsScriptUrl: scriptUrlInput.trim(),
      assetBaseUrl: origin,
      bannerUrlOverride: gsBannerOverride.trim() || undefined,
      avatarUrlOverride: gsAvatarOverride.trim() || undefined,
      embedMode,
    });
  };

  const computeParamUrl = () => {
    const fallbackOrigin =
      typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://example.com/';
    const rawBase = gsParamBaseUrl.trim() || fallbackOrigin;
    const isTopic = gsParamTarget.startsWith('topic:');
    const targetVal = gsParamTarget.replace(/^(page|topic):/, '');
    const validScript = validateAppsScriptUrl(scriptUrlInput.trim());
    return buildAppUrl({
      baseUrl: rawBase,
      page: isTopic ? '' : targetVal,
      topic: isTopic ? targetVal : '',
      tab: targetVal === 'drive-docs-images' ? gsParamTab : '',
      embed: gsParamEmbed,
      api: gsParamIncludeApi && validScript.valid ? validScript.url : '',
    });
  };

  const render = () => {
    const state = actions.getState();
    const scriptCheck = validateAppsScriptUrl(scriptUrlInput);
    const htmlCode = buildHtmlOutput('google-sites');
    const byteSizeKb = Math.round(new Blob([htmlCode]).size / 1024);
    const appsScriptCode = generateAppsScriptCode(driveFolderIdInput || state.sync.driveFolderId);
    const defaultOrigin =
      typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://example.com/';
    const builtParamUrl = computeParamUrl();
    const safeOpenParamUrl = safeUrl(builtParamUrl, '#');
    const isHttpWarn = /^http:\/\//i.test(builtParamUrl);
    const isBadSchemeWarn = Boolean(builtParamUrl) && !/^https?:\/\//i.test(builtParamUrl);
    const hasParamWarn = isHttpWarn || isBadSchemeWarn;

    container.innerHTML = `<div class="space-y-6">
      <div class="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-4 lg:flex-row lg:items-end">
        <div>
          <div class="text-xs font-semibold text-[#742B90]">PURE HTML5 EXPORT · GOOGLE SITES &amp; GOOGLE DRIVE</div>
          <h2 class="mt-1 text-2xl font-bold text-black">ส่งออกระบบเป็น Pure HTML5 เพื่อนำขึ้น Google Sites</h2>
          <p class="mt-1 text-sm text-zinc-600">สร้างไฟล์ HTML สมบูรณ์ในไฟล์เดียวพร้อมหน้าแรก Dashboard, Dashboard2, ตารางสอน 2/2569, โครงการสอน ส22107 / ส23105, คลังเอกสาร Drive และระบบแก้ไขบันทึกข้อมูลในเบราว์เซอร์ (localStorage)</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/km-google-sites.html"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 rounded-lg border border-[#742B90] bg-white px-3.5 py-2 text-xs font-semibold text-[#742B90] hover:bg-[#F7F1FA]"
          >
            ${iconSvg('external-link', 'h-3.5 w-3.5')}
            <span>เปิดดูตัวอย่าง Pure HTML</span>
          </a>
          <button type="button" id="gs-download-html-btn" class="inline-flex items-center gap-1.5 rounded-lg bg-[#742B90] px-4 py-2 text-xs font-semibold text-white hover:bg-[#581E6E]">
            ${iconSvg('download', 'h-4 w-4')}
            <span>ดาวน์โหลดไฟล์ HTML (${byteSizeKb} KB)</span>
          </button>
        </div>
      </div>

      ${gsNotice ? `<div role="status" class="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">${escapeHtml(gsNotice)}</div>` : ''}
      ${gsError ? `<div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">${escapeHtml(gsError)}</div>` : ''}

      <section class="rounded-xl border border-[#742B90]/25 bg-[#F7F1FA]/55 p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-black">1. ตั้งค่า Google Drive และลิงก์รูปภาพก่อนส่งออก HTML</h3>
            <p class="text-xs text-zinc-600">ไฟล์ HTML ที่ส่งออกจะบรรจุข้อมูลทั้งหมดในไฟล์เดียว พร้อมลิงก์คลังไฟล์ Google Drive และสามารถแก้ไขข้อมูลเพิ่มเติมได้ในเบราว์เซอร์ของผู้ใช้งาน</p>
          </div>
          <button type="button" id="gs-save-cfg-btn" class="inline-flex items-center gap-1.5 rounded-lg bg-[#742B90] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#581E6E]">
            ${iconSvg('save', 'h-3.5 w-3.5')}
            <span>บันทึกการตั้งค่า</span>
          </button>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="gs-drive-folder-input" class="block text-xs font-semibold text-black">Google Drive Folder ID (คลังเอกสารและภาพกิจกรรม)</label>
            <input id="gs-drive-folder-input" type="text" value="${escapeHtml(driveFolderIdInput)}" placeholder="เช่น 1NkaasNsllImra6G4wGQfewpKmbolPP1C" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-black" />
            <p class="mt-1 text-[11px] text-zinc-500">ใช้สำหรับลิงก์คลังเอกสาร Google Drive และอัลบั้มภาพกิจกรรมผ่าน Apps Script</p>
          </div>
          <div>
            <label for="gs-script-url-input" class="block text-xs font-semibold text-black">Google Apps Script Web App URL (/exec) (ไม่บังคับ)</label>
            <input id="gs-script-url-input" type="url" value="${escapeHtml(scriptUrlInput)}" placeholder="https://script.google.com/macros/s/.../exec" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-black" />
            <p class="mt-1 text-[11px] ${scriptUrlInput.trim() && !scriptCheck.valid ? 'text-red-600' : 'text-zinc-500'}">
              ${scriptUrlInput.trim() && !scriptCheck.valid ? escapeHtml(scriptCheck.error ?? '') : 'ใช้สำหรับโหลดอัลบั้มภาพจาก Google Drive หรือฝังหน้าเว็บผ่าน Apps Script'}
            </p>
          </div>
          <div>
            <label for="gs-banner-url-input" class="block text-xs font-semibold text-black">ลิงก์ภาพแบนเนอร์หัวเว็บ (HTTPS / Google Drive, ไม่บังคับ)</label>
            <input id="gs-banner-url-input" type="url" value="${escapeHtml(gsBannerOverride)}" placeholder="เว้นว่างเพื่อใช้แบนเนอร์ปัจจุบันของระบบ" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-black" />
          </div>
          <div>
            <label for="gs-avatar-url-input" class="block text-xs font-semibold text-black">ลิงก์รูปโปรไฟล์ครู (HTTPS / Google Drive, ไม่บังคับ)</label>
            <input id="gs-avatar-url-input" type="url" value="${escapeHtml(gsAvatarOverride)}" placeholder="เว้นว่างเพื่อใช้รูปโปรไฟล์ปัจจุบันของระบบ" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-black" />
          </div>
        </div>
      </section>

      <div class="grid gap-5 lg:grid-cols-2">
        <section class="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 space-y-4">
          <div class="space-y-3">
            <div class="flex items-center gap-2 text-sm font-bold text-[#742B90]">
              ${iconSvg('code', 'h-5 w-5')}
              <span>วิธีที่ 1: วางโค้ด HTML ลง Google Sites โดยตรง (Embed Code)</span>
            </div>
            <p class="text-xs leading-relaxed text-zinc-600">
              เหมาะสำหรับสร้างหน้าเว็บ HTML ทั้งหน้าแล้วนำไปวางใน Google Sites ทันที พร้อมข้อมูลทั้งหมดในไฟล์เดียวและบันทึกการแก้ไขลงในเบราว์เซอร์ได้ทันที
            </p>
            <ol class="list-decimal space-y-1.5 pl-4 text-xs text-zinc-700 leading-relaxed">
              <li>กดปุ่ม <span class="font-semibold text-[#742B90]">คัดลอกโค้ด Pure HTML</span> ด้านล่าง</li>
              <li>เปิด <span class="font-semibold text-black">Google Sites</span> → เมนู <span class="font-semibold">แทรก (Insert) → ฝัง (Embed) → ฝังโค้ด (Embed code)</span></li>
              <li>วางโค้ด HTML แล้วกด <span class="font-semibold">ถัดไป → แทรก</span> และปรับขนาดกรอบให้เต็มความกว้างหน้าเว็บ</li>
            </ol>
          </div>
          <div class="flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
            <button type="button" id="gs-copy-html-btn" class="inline-flex items-center gap-1.5 rounded-lg bg-[#742B90] px-4 py-2 text-xs font-semibold text-white hover:bg-[#581E6E]">
              ${iconSvg('copy', 'h-3.5 w-3.5')}
              <span>คัดลอกโค้ด Pure HTML</span>
            </button>
            <button type="button" id="gs-toggle-preview-code-btn" class="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-zinc-50">
              ${iconSvg('file-text', 'h-3.5 w-3.5')}
              <span>${gsShowCodePreview ? 'ซ่อนโค้ด HTML' : 'ดูตัวอย่างโค้ด HTML'}</span>
            </button>
          </div>
        </section>

        <section class="flex flex-col justify-between rounded-xl border border-[#D5B9E1] bg-[#FAF6FB]/60 p-5 space-y-4">
          <div class="space-y-3">
            <div class="flex items-center gap-2 text-sm font-bold text-[#742B90]">
              ${iconSvg('folder-sync', 'h-5 w-5')}
              <span>วิธีที่ 2: อัปโหลดขึ้น Apps Script (Code.gs + Index.html) แล้วฝัง URL</span>
            </div>
            <p class="text-xs leading-relaxed text-zinc-600">
              เหมาะสำหรับการฝังบน Google Sites ด้วย URL พร้อมเชื่อมต่อคลังไฟล์และอัลบั้มภาพจาก Google Drive ผ่าน Google Apps Script
            </p>
            <ol class="list-decimal space-y-1.5 pl-4 text-xs text-zinc-700 leading-relaxed">
              <li>เปิด <span class="font-semibold text-black">script.google.com</span> → สร้างโปรเจกต์ใหม่</li>
              <li>วางโค้ด <span class="font-mono font-semibold text-[#742B90]">Code.gs</span> (รองรับ <span class="font-mono">XFrameOptionsMode.ALLOWALL</span> สำหรับ Google Sites)</li>
              <li>กดปุ่ม <span class="font-semibold">+</span> ข้างคำว่า Files → เลือก <span class="font-semibold">HTML</span> ตั้งชื่อว่า <span class="font-mono font-semibold text-[#742B90]">Index</span> แล้ววางโค้ด <span class="font-mono font-semibold">Index.html</span></li>
              <li>กด <span class="font-semibold">Deploy → New deployment → Web app</span> (Execute as: Me, Who has access: Anyone)</li>
              <li>นำ Web App URL (<span class="font-mono">/exec</span>) ไปวางใน <span class="font-semibold">Google Sites → แทรก → ฝัง → ตาม URL (By URL)</span></li>
            </ol>
          </div>
          <div class="flex flex-wrap gap-2 border-t border-[#D5B9E1]/60 pt-3">
            <button type="button" id="gs-copy-codegs-btn" class="inline-flex items-center gap-1.5 rounded-lg border border-[#742B90] bg-white px-3.5 py-2 text-xs font-semibold text-[#742B90] hover:bg-[#F7F1FA]">
              ${iconSvg('copy', 'h-3.5 w-3.5')}
              <span>คัดลอกโค้ด Code.gs</span>
            </button>
            <button type="button" id="gs-copy-indexhtml-btn" class="inline-flex items-center gap-1.5 rounded-lg bg-[#742B90] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#581E6E]">
              ${iconSvg('copy', 'h-3.5 w-3.5')}
              <span>คัดลอก Index.html</span>
            </button>
            <button type="button" id="gs-download-indexhtml-btn" class="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-zinc-50">
              ${iconSvg('download', 'h-3.5 w-3.5')}
              <span>โหลด Index.html</span>
            </button>
          </div>
        </section>
      </div>

      <section class="rounded-xl border border-[#D5B9E1] bg-white p-5 space-y-4">
        <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 class="text-base font-bold text-[#431853]">2. ตัวช่วยสร้างลิงก์พารามิเตอร์สำหรับเมนู Google Sites (?page / ?topic / ?embed=1)</h3>
            <p class="text-xs text-zinc-600">ใช้จับคู่หน้าเว็บหรือหัวข้อ KM กับแต่ละเมนูใน Google Sites โดยซ่อนแถบเมนูซ้อนและปุ่มแก้ไขผู้ดูแลระบบอัตโนมัติ</p>
          </div>
          <span class="rounded-lg bg-[#F4ECF7] px-2.5 py-1 text-[11px] font-bold text-[#742B90] self-start">HTTPS Deep-Link Builder</span>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label for="gs-param-target" class="block text-xs font-semibold text-black">หน้า/หัวข้อปลายทาง</label>
            <select id="gs-param-target" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-black">
              <optgroup label="หน้าหลักและข้อมูลครู">
                <option value="page:home" ${gsParamTarget === 'page:home' ? 'selected' : ''}>หน้าแรก (?page=home)</option>
                <option value="page:dashboard" ${gsParamTarget === 'page:dashboard' ? 'selected' : ''}>Dashboard (?page=dashboard)</option>
                <option value="page:dashboard2" ${gsParamTarget === 'page:dashboard2' ? 'selected' : ''}>Dashboard2 (?page=dashboard2)</option>
                <option value="page:profile-personal" ${gsParamTarget === 'page:profile-personal' ? 'selected' : ''}>ประวัติส่วนตัว (?page=profile-personal)</option>
                <option value="page:home-schedule" ${gsParamTarget === 'page:home-schedule' ? 'selected' : ''}>ตารางสอน 2/2569 (?page=home-schedule)</option>
                <option value="page:home-workload" ${gsParamTarget === 'page:home-workload' ? 'selected' : ''}>ภาระงาน (?page=home-workload)</option>
                <option value="page:drive-docs-images" ${gsParamTarget === 'page:drive-docs-images' ? 'selected' : ''}>Drive+เอกสาร/ภาพ (?page=drive-docs-images)</option>
              </optgroup>
              <optgroup label="หัวข้อ KM รายหมวด (12 เมนู)">
                ${state.topics
                  .map(
                    (t) =>
                      `<option value="topic:${escapeHtml(t.id)}" ${
                        gsParamTarget === `topic:${t.id}` ? 'selected' : ''
                      }>${escapeHtml(t.menuTitle)} (?topic=${escapeHtml(t.id)})</option>`
                  )
                  .join('')}
              </optgroup>
            </select>
          </div>

          <div>
            <label for="gs-param-tab" class="block text-xs font-semibold text-black">แท็บย่อย (หน้า Drive+เอกสาร/ภาพ)</label>
            <select id="gs-param-tab" ${
              gsParamTarget !== 'page:drive-docs-images' ? 'disabled' : ''
            } class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-black disabled:bg-zinc-100 disabled:text-zinc-400">
              <option value="part1" ${gsParamTab === 'part1' ? 'selected' : ''}>ส่วนที่ 1: ทะเบียนเอกสาร (?tab=part1)</option>
              <option value="part2" ${gsParamTab === 'part2' ? 'selected' : ''}>ส่วนที่ 2: คลังภาพหลักฐาน (?tab=part2)</option>
            </select>
          </div>

          <div class="sm:col-span-2">
            <label for="gs-param-base" class="block text-xs font-semibold text-black">Base URL ของเว็บแอปหรือ Apps Script /exec (HTTPS)</label>
            <input id="gs-param-base" type="url" value="${escapeHtml(gsParamBaseUrl)}" placeholder="${escapeHtml(defaultOrigin)}" class="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-black" />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-5 text-xs">
          <label class="inline-flex items-center gap-2 font-semibold text-[#431853] cursor-pointer">
            <input id="gs-param-embed" type="checkbox" ${gsParamEmbed ? 'checked' : ''} class="h-4 w-4 accent-[#742B90]" />
            <span>เปิดโหมดฝัง (?embed=1) — ซ่อนเมนูซ้อนและปุ่มผู้ดูแล</span>
          </label>
          <label class="inline-flex items-center gap-2 font-semibold text-[#431853] cursor-pointer">
            <input id="gs-param-api" type="checkbox" ${gsParamIncludeApi ? 'checked' : ''} ${
              !scriptCheck.valid ? 'disabled' : ''
            } class="h-4 w-4 accent-[#742B90]" />
            <span class="${!scriptCheck.valid ? 'text-zinc-400' : ''}">แนบ Apps Script API URL (?api=...)</span>
          </label>
        </div>

        <div id="gs-param-box" class="flex flex-col gap-2 rounded-lg border ${
          hasParamWarn ? 'border-red-300 bg-red-50' : 'border-[#D5B9E1] bg-[#FAF6FB]'
        } p-3 sm:flex-row sm:items-center">
          <code id="gs-param-preview" class="flex-1 break-all font-mono text-xs ${
            hasParamWarn ? 'text-red-700' : 'text-[#2A0F35]'
          }">${escapeHtml(builtParamUrl)}</code>
          <div class="flex items-center gap-2 shrink-0">
            <a id="gs-param-open-link" href="${escapeHtml(safeOpenParamUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-50">
              ${iconSvg('external-link', 'h-3.5 w-3.5')}
              <span>เปิดทดสอบ</span>
            </a>
            <button type="button" id="gs-copy-param-url-btn" class="inline-flex items-center gap-1 rounded-lg bg-[#742B90] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#581E6E]">
              ${iconSvg('copy', 'h-3.5 w-3.5')}
              <span>คัดลอก URL</span>
            </button>
          </div>
        </div>
        <p id="gs-param-warn" class="text-xs font-semibold text-red-600 ${hasParamWarn ? '' : 'hidden'}">${
          isBadSchemeWarn
            ? 'คำเตือน: รูปแบบ Base URL ต้องขึ้นต้นด้วย https:// เท่านั้น'
            : 'คำเตือน: Base URL กำลังใช้ http:// กรุณาเปลี่ยนเป็น https:// ก่อนนำไปฝังบน Google Sites'
        }</p>
      </section>

      ${
        gsShowCodePreview
          ? `<section class="rounded-xl border border-zinc-200 bg-white p-5 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-[#742B90]">โค้ด Pure HTML5 (ไฟล์เดียวสมบูรณ์)</span>
                <span class="font-mono text-[11px] text-zinc-500">${byteSizeKb} KB</span>
              </div>
              <pre class="max-h-96 overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] leading-relaxed text-zinc-800">${escapeHtml(htmlCode)}</pre>
            </section>`
          : ''
      }
    </div>`;

    const folderEl = container.querySelector('#gs-drive-folder-input');
    const urlEl = container.querySelector('#gs-script-url-input');
    const bannerEl = container.querySelector('#gs-banner-url-input');
    const avatarEl = container.querySelector('#gs-avatar-url-input');

    folderEl?.addEventListener('input', () => {
      driveFolderIdInput = folderEl.value.trim();
    });
    urlEl?.addEventListener('input', () => {
      scriptUrlInput = urlEl.value;
    });
    bannerEl?.addEventListener('input', () => {
      gsBannerOverride = bannerEl.value;
    });
    avatarEl?.addEventListener('input', () => {
      gsAvatarOverride = avatarEl.value;
    });

    container.querySelector('#gs-save-cfg-btn')?.addEventListener('click', () => {
      const cleanScriptUrl = scriptUrlInput.trim();
      if (cleanScriptUrl && !validateAppsScriptUrl(cleanScriptUrl).valid) {
        gsError = validateAppsScriptUrl(cleanScriptUrl).error || 'URL ของ Apps Script ไม่ถูกต้อง';
        gsNotice = '';
        render();
        return;
      }
      gsError = '';
      gsNotice = 'บันทึกการตั้งค่าสำหรับส่งออก HTML และ Google Sites เรียบร้อยแล้ว';
      actions.updateSyncMeta(driveFolderIdInput.trim(), cleanScriptUrl);
    });

    container.querySelector('#gs-download-html-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput('google-sites');
      downloadTextFile('km-google-sites.html', html);
      gsError = '';
      gsNotice = 'ดาวน์โหลดไฟล์ km-google-sites.html (Pure HTML5) เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดไฟล์ km-google-sites.html แล้ว');
      render();
    });

    const copyTextSafely = async (text, noticeMsg, toastMsg) => {
      try {
        await navigator.clipboard.writeText(text);
        gsError = '';
        gsNotice = noticeMsg;
        actions.showToast(toastMsg);
      } catch {
        gsNotice = '';
        gsError = 'ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกข้อความจากหน้าจอโดยตรง';
        actions.showToast('คัดลอกไปยังคลิปบอร์ดไม่สำเร็จ');
      }
      render();
    };

    container.querySelector('#gs-copy-html-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput('google-sites');
      void copyTextSafely(
        html,
        'คัดลอกโค้ด Pure HTML ทั้งหมดแล้ว นำไปวางใน Google Sites → แทรก → ฝัง → ฝังโค้ด ได้ทันที',
        'คัดลอกโค้ด Pure HTML แล้ว'
      );
    });

    container.querySelector('#gs-copy-codegs-btn')?.addEventListener('click', () => {
      void copyTextSafely(
        appsScriptCode,
        'คัดลอกโค้ด Code.gs (พร้อมรองรับ Google Sites XFrameOptionsMode.ALLOWALL) เรียบร้อยแล้ว',
        'คัดลอกโค้ด Code.gs แล้ว'
      );
    });

    container.querySelector('#gs-copy-indexhtml-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput('apps-script');
      void copyTextSafely(
        html,
        'คัดลอกโค้ด Index.html สำหรับวางใน Google Apps Script เรียบร้อยแล้ว',
        'คัดลอกโค้ด Index.html แล้ว'
      );
    });

    container.querySelector('#gs-download-indexhtml-btn')?.addEventListener('click', () => {
      const html = buildHtmlOutput('apps-script');
      downloadTextFile('Index.html', html);
      gsError = '';
      gsNotice = 'ดาวน์โหลดไฟล์ Index.html สำหรับ Google Apps Script เรียบร้อยแล้ว';
      actions.showToast('ดาวน์โหลดไฟล์ Index.html แล้ว');
      render();
    });

    container.querySelector('#gs-toggle-preview-code-btn')?.addEventListener('click', () => {
      gsShowCodePreview = !gsShowCodePreview;
      render();
    });

    container.querySelector('#gs-param-target')?.addEventListener('change', (e) => {
      gsParamTarget = e.target.value;
      render();
    });
    container.querySelector('#gs-param-tab')?.addEventListener('change', (e) => {
      gsParamTab = e.target.value;
      render();
    });
    container.querySelector('#gs-param-base')?.addEventListener('input', (e) => {
      gsParamBaseUrl = e.target.value;
      const boxEl = container.querySelector('#gs-param-box');
      const previewEl = container.querySelector('#gs-param-preview');
      const openEl = container.querySelector('#gs-param-open-link');
      const warnEl = container.querySelector('#gs-param-warn');
      const nextUrl = computeParamUrl();
      const nextSafeOpen = safeUrl(nextUrl, '#');
      const nextHttpWarn = /^http:\/\//i.test(nextUrl);
      const nextBadScheme = Boolean(nextUrl) && !/^https?:\/\//i.test(nextUrl);
      const nextHasWarn = nextHttpWarn || nextBadScheme;
      if (previewEl) {
        previewEl.textContent = nextUrl;
        previewEl.className = `flex-1 break-all font-mono text-xs ${
          nextHasWarn ? 'text-red-700' : 'text-[#2A0F35]'
        }`;
      }
      if (boxEl) {
        boxEl.className = `flex flex-col gap-2 rounded-lg border ${
          nextHasWarn ? 'border-red-300 bg-red-50' : 'border-[#D5B9E1] bg-[#FAF6FB]'
        } p-3 sm:flex-row sm:items-center`;
      }
      if (openEl) openEl.setAttribute('href', nextSafeOpen);
      if (warnEl) {
        warnEl.textContent = nextBadScheme
          ? 'คำเตือน: รูปแบบ Base URL ต้องขึ้นต้นด้วย https:// เท่านั้น'
          : 'คำเตือน: Base URL กำลังใช้ http:// กรุณาเปลี่ยนเป็น https:// ก่อนนำไปฝังบน Google Sites';
        warnEl.classList.toggle('hidden', !nextHasWarn);
      }
    });
    container.querySelector('#gs-param-embed')?.addEventListener('change', (e) => {
      gsParamEmbed = Boolean(e.target.checked);
      render();
    });
    container.querySelector('#gs-param-api')?.addEventListener('change', (e) => {
      gsParamIncludeApi = Boolean(e.target.checked);
      render();
    });
    container.querySelector('#gs-copy-param-url-btn')?.addEventListener('click', () => {
      const nextUrl = computeParamUrl();
      void copyTextSafely(
        nextUrl,
        'คัดลอกลิงก์พารามิเตอร์สำหรับ Google Sites แล้ว',
        'คัดลอกลิงก์พารามิเตอร์แล้ว'
      );
    });
  };

  render();
}

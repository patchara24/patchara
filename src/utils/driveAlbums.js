import { safeUrl } from '../html/dom.js';

export const ACTIVITY_ROOT_FOLDER_ID = '1NkaasNsllImra6G4wGQfewpKmbolPP1C';
export const ALBUM_CACHE_KEY = 'ns_teacher_kms_albums_cache_v1';
export const ALBUM_SYNC_INTERVAL_MS = 30000;

export const DRIVE_FOLDERS_CONFIG = {
  apiUrl:
    'https://script.google.com/macros/s/AKfycbx6zwAw_H7NvbBmfxDcDt03JWaK_6CDktcb-nkgt7m147OSLzwUJXibRwjZI7YqhYXSuA/exec',
  folders: [
    {
      title: 'โครงการสอน (ส22107 & ส23105)',
      docFolderId: '13V2UE2u6esID1IIuzpOtXdHZ3EXwYt35',
      imgFolderId: '1XxoflShRBYVxajLiz82T_z4frbFL-Ixp',
    },
    {
      title: 'แผนการจัดการเรียนรู้',
      docFolderId: '1_8ORYHV6xY_w2gAC5eegmacj1pdUTmGj',
      imgFolderId: '1VPKGtp3LohlXZ8C6YlTEHQzk7B-8xCtL',
    },
    {
      title: 'นิเทศการสอน (29/30)2',
      docFolderId: '18x52YTA5lasx03MJUaUd7mjcFmfW9Jr5',
      imgFolderId: '1xu9jGBqsHJjjVEdsIM8Xb1ChBGRrmQz1',
    },
    {
      title: 'กรอบหลักสูตรและมาตรฐานผู้เรียน',
      docFolderId: '1iQm8Ek7kM-jf_OqrhQlRyF8dAVmHnLUR',
      imgFolderId: '1Bd4rMJoJA1vJMNtgY9g3BjdnvLGPdv_2',
    },
    {
      title: 'สื่อการเรียนรู้ ใบงาน',
      docFolderId: '1wrhUPBs2JumInPysu5AfsaLObt_SYa0-',
      imgFolderId: '1BAB012TlcAdruQShwbEirPqHyGFwxIyc',
    },
    {
      title: 'คุณลักษณะอันพึง',
      docFolderId: '1hvQa0FspumtWIeowuZvActafG9m2UJjS',
      imgFolderId: '1LoQu5Ni8TjvFuv_V89eQYBz_f7D3HdPI',
    },
    {
      title: 'กิจกรรมพัฒนาผู้เรียน',
      docFolderId: '18ZARlrLds3zPvZ-dJlY0-DSQ6VATy-Fb',
      imgFolderId: '1s-MOA2WHqtalQPEdmPcZVSUda7KdyS8f',
    },
    {
      title: 'PLC',
      docFolderId: '1ZApMDAsq67dOOKgIzW6ScnIEcJ7p-3c6',
      imgFolderId: '1CIozcYn8jJqDFLBV-t_0eXFcbJykLiYZ',
    },
    {
      title: 'วิจัยปฏิบัติการในชั้นเรียน',
      docFolderId: '1A0HZfrhZjBMQYW0NIGA5I4xfE3iJ57jX',
      imgFolderId: '15RTQXfPvj1FBSuZb743KebOAnFO_KMMe',
    },
    {
      title: '(PA)',
      docFolderId: '1eB5zRFsj52fTVgopNtYh67vouP_6n1XY',
      imgFolderId: '1gLGt4biFdqqB-u_xbCSEmJmfFDaavlwf',
    },
    {
      title: 'T-SAR และคลังเอกสาร',
      docFolderId: '1bbKUE9udwISX_gdQEicTQedFAIBt7a7n',
      imgFolderId: '1dKF1eChaLuEDNnakZT6ZF6fhTvkCRPcf',
    },
  ],
  topicToFolderIndex: {
    'syllabus-s22107-s23105': 0,
    'd1-lesson-plan': 1,
    'd1-supervision': 2,
    'd4-curriculum': 3,
    'd1-media': 4,
    'd2-student-works': 4,
    'd2-character': 5,
    'd2-competency': 6,
    'd3-plc': 7,
    'd1-research': 8,
    'd3-pa': 9,
    'd3-tsar': 10,
  },
};

export function getDriveFolderUrl(folderId = ACTIVITY_ROOT_FOLDER_ID) {
  const cleanId = (folderId || ACTIVITY_ROOT_FOLDER_ID).trim();
  return `https://drive.google.com/drive/folders/${encodeURIComponent(cleanId)}`;
}

export function getDriveImageUrl(fileId) {
  const trimmed = String(fileId ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return safeUrl(trimmed);
  }
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(trimmed)}&sz=w800`;
}

export function normalizeActivityAlbums(
  rawAlbums,
  prevAlbums = [],
  rootFolderId = ACTIVITY_ROOT_FOLDER_ID
) {
  if (!Array.isArray(rawAlbums)) return [];
  const prevCoverMap = new Map(prevAlbums.map((a) => [a.id, a.cover]));

  return rawAlbums
    .map((entry, idx) => {
      const alb = entry && typeof entry === 'object' ? entry : {};
      const folderId = String(alb.id || alb.folderId || `album-${idx}`).trim();
      const rawImages =
        alb.images ??
        alb.photos ??
        alb.files ??
        (alb.coverId ? [alb.coverId] : alb.coverUrl ? [alb.coverUrl] : []);

      const images = Array.isArray(rawImages)
        ? rawImages
            .map((img) => {
              if (typeof img === 'string') return img.trim();
              if (img && typeof img === 'object') {
                return String(img.id || img.fileId || img.url || '').trim();
              }
              return '';
            })
            .filter(Boolean)
        : [];

      const prevCover = prevCoverMap.get(folderId);
      const cover =
        prevCover && images.includes(prevCover)
          ? prevCover
          : images.length > 0
            ? images[Math.floor(Math.random() * images.length)]
            : '';

      const count = typeof alb.count === 'number' ? alb.count : images.length;
      const rawTargetFolder = alb.id || alb.folderId;
      const fallbackUrl = rawTargetFolder
        ? getDriveFolderUrl(String(rawTargetFolder))
        : getDriveFolderUrl(rootFolderId);
      const url = safeUrl(String(alb.url || alb.link || fallbackUrl), fallbackUrl);

      return {
        id: folderId,
        name: String(alb.name || alb.title || alb.folderName || 'อัลบั้มกิจกรรม').trim(),
        url,
        images,
        count,
        cover,
      };
    })
    .filter((a) => Boolean(a.name));
}

export function pickRandomAlbumCovers(albums) {
  return albums.map((alb) => {
    if (!alb.images || alb.images.length === 0) return alb;
    let nextCover = alb.images[Math.floor(Math.random() * alb.images.length)];
    if (alb.images.length > 1 && nextCover === alb.cover) {
      const others = alb.images.filter((img) => img !== alb.cover);
      if (others.length > 0) {
        nextCover = others[Math.floor(Math.random() * others.length)];
      }
    }
    return { ...alb, cover: nextCover };
  });
}

export function loadCachedActivityAlbums(prevAlbums = []) {
  try {
    if (typeof localStorage === 'undefined') return [];
    const cached = localStorage.getItem(ALBUM_CACHE_KEY);
    if (!cached) return [];
    const parsed = JSON.parse(cached);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return normalizeActivityAlbums(parsed, prevAlbums);
    }
  } catch {
    // Ignore storage parse failure
  }
  return [];
}

export function saveCachedActivityAlbums(albums) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ALBUM_CACHE_KEY, JSON.stringify(albums));
  } catch {
    // Ignore storage quota failure
  }
}

export function extractRawAlbumsPayload(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return null;
  const candidate = data.albums ?? data.folders ?? data.activityAlbums;
  return Array.isArray(candidate) ? candidate : null;
}

function fetchViaJsonp(url) {
  return new Promise((resolve, reject) => {
    const cbName = `__kmAlbumJsonp_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');

    const cleanup = () => {
      window.clearTimeout(timer);
      try {
        delete window[cbName];
      } catch {
        window[cbName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('หมดเวลาเชื่อมต่อ Google Drive ผ่าน JSONP'));
    }, 12000);

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('ไม่สามารถโหลดข้อมูลอัลบั้มผ่าน JSONP ได้'));
    };

    const sep = url.includes('?') ? '&' : '?';
    script.src = `${url}${sep}callback=${encodeURIComponent(cbName)}`;
    document.head.appendChild(script);
  });
}

export function parseJsonTextSafe(text) {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed || trimmed.startsWith('<')) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

export function isAppsScriptDevUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.hostname === 'script.google.com' && parsed.pathname.endsWith('/dev');
  } catch {
    return /\/dev(?:[?#].*)?$/i.test(trimmed);
  }
}

export async function fetchDriveActivityAlbums(
  appsScriptUrl,
  folderId = ACTIVITY_ROOT_FOLDER_ID,
  options
) {
  const manual = Boolean(options?.manual);
  const cleanFolderId = (folderId || ACTIVITY_ROOT_FOLDER_ID).trim();

  // 1. Direct Apps Script HtmlService bridge if hosted inside Google Sites / Apps Script
  const gasRun = window?.google?.script?.run;

  if (gasRun && typeof gasRun.getKmActivityAlbumsFromDrive === 'function') {
    const res = await new Promise((resolve, reject) => {
      gasRun
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getKmActivityAlbumsFromDrive?.(cleanFolderId);
    });
    const extracted = extractRawAlbumsPayload(res);
    if (extracted) return extracted;
  }

  const trimmedUrl = String(appsScriptUrl || '').trim();
  if (!trimmedUrl) return null;

  if (isAppsScriptDevUrl(trimmedUrl)) {
    if (manual) {
      throw new Error(
        'URL ปัจจุบันเป็นโหมดทดสอบ (/dev) กรุณา Deploy เป็น Web App (/exec) และตั้งค่า Who has access เป็น Anyone ก่อนซิงค์'
      );
    }
    return null;
  }

  const sep = trimmedUrl.includes('?') ? '&' : '?';
  const albumApiUrl = `${trimmedUrl}${sep}action=getAlbums&folderId=${encodeURIComponent(
    cleanFolderId
  )}&_t=${Date.now()}`;

  // 2. Direct GET fetch
  try {
    const res = await fetch(albumApiUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });
    const data = parseJsonTextSafe(await res.text());
    const extracted = extractRawAlbumsPayload(data);
    if (extracted) return extracted;
  } catch {
    // Fall through to JSONP and backend proxy
  }

  // 3. JSONP GET fallback
  try {
    const data = await fetchViaJsonp(albumApiUrl);
    const extracted = extractRawAlbumsPayload(data);
    if (extracted) return extracted;
  } catch {
    // Fall through to server proxy
  }

  // 4. Server proxy fallback (/api/apps-script)
  const proxyRes = await fetch('/api/apps-script', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      scriptUrl: trimmedUrl,
      action: 'getAlbums',
      payload: { folderId: cleanFolderId },
    }),
  });
  const proxyText = await proxyRes.text();
  const proxyData = parseJsonTextSafe(proxyText);
  if (!proxyData) {
    if (manual) {
      throw new Error('ไม่สามารถซิงค์อัลบั้มภาพจาก Google Drive ได้ในขณะนี้ (เซิร์ฟเวอร์ไม่ได้ส่งข้อมูล JSON)');
    }
    return null;
  }
  if (!proxyRes.ok) {
    if (manual) {
      throw new Error(proxyData.error || 'ไม่สามารถซิงค์อัลบั้มภาพจาก Google Drive ได้');
    }
    return null;
  }
  return extractRawAlbumsPayload(proxyData);
}

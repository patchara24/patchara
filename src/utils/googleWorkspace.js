import { parseJsonTextSafe } from './driveAlbums.js';
import { validateAppsScriptUrl } from './kmLogic.js';

async function callAppsScript(scriptUrl, action, payload) {
  const check = validateAppsScriptUrl(scriptUrl);
  if (!check.valid) {
    throw new Error(check.error || 'กรุณาระบุ Web App URL ของ Google Apps Script');
  }

  const res = await fetch('/api/apps-script', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      scriptUrl: check.url,
      action,
      payload,
    }),
  });

  const textBody = await res.text();
  const data = parseJsonTextSafe(textBody);
  if (!data) {
    throw new Error(
      'ไม่สามารถเชื่อมต่อบริการ Google Apps Script ได้ (เซิร์ฟเวอร์ตอบกลับไม่ใช่ JSON กรุณาตรวจสอบ Web App URL /exec)'
    );
  }
  if (!res.ok) {
    throw new Error(data.error || 'ไม่สามารถติดต่อ Google Apps Script ได้');
  }
  return data;
}

export async function testAppsScriptConnection(scriptUrl, driveFolderId) {
  return callAppsScript(scriptUrl, 'ping', {
    driveFolderId: driveFolderId?.trim() || undefined,
  });
}

export async function listDriveKmFiles(scriptUrl, folderId) {
  const res = await callAppsScript(scriptUrl, 'listDriveFiles', {
    folderId: folderId?.trim() || '',
  });
  return res.files ?? [];
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ที่เลือกได้'));
    reader.readAsDataURL(file);
  });
}

export async function uploadFileToDrive(scriptUrl, file, folderId) {
  const base64Data = await fileToBase64(file);
  const res = await callAppsScript(scriptUrl, 'uploadDriveFile', {
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    base64Data,
    folderId: folderId?.trim() || '',
  });
  return res.file;
}

export async function deleteDriveFile(scriptUrl, fileId) {
  await callAppsScript(scriptUrl, 'deleteDriveFile', {
    fileId: fileId.trim(),
  });
}

export async function createKmGoogleDoc(scriptUrl, topic, teacherName, folderId) {
  const bodyText = [
    `${topic.domainTitle} (${topic.indicatorCode})`,
    `หัวข้อ: ${topic.menuTitle}`,
    `ผู้จัดทำ: ${teacherName} · โรงเรียนนครสวรรค์`,
    `ปีการศึกษา ${topic.academicYear} · ปีงบประมาณ ${topic.fiscalYear}`,
    '',
    '1. คำอธิบายและวัตถุประสงค์',
    topic.description,
    ...topic.objectives.map((o, idx) => `   ${idx + 1}. ${o}`),
    '',
    '2. สรุปรายการหลักฐาน',
    ...topic.evidenceRows.map(
      (ev, idx) => `   ${idx + 1}. ${ev.title} (${ev.fileType}) - ${ev.status}`
    ),
    '',
    '3. ผลลัพธ์ที่เกิดกับนักเรียน',
    topic.studentOutcomes,
    '',
    '4. การสะท้อนผลและแนวทางพัฒนาต่อยอด',
    `จุดเด่นและความสำเร็จ: ${topic.reflection}`,
    ...(topic.improvementNotes
      ? [`สิ่งที่ควรปรับปรุงพัฒนา: ${topic.improvementNotes}`]
      : []),
    `แนวทางพัฒนาต่อยอด: ${topic.nextSteps}`,
  ].join('\n');

  const res = await callAppsScript(scriptUrl, 'createKmDoc', {
    title: `KM_${topic.menuTitle}_${teacherName}_${topic.academicYear}`,
    bodyText,
    folderId: folderId?.trim() || '',
  });

  return {
    documentId: res.documentId,
    documentUrl: res.documentUrl,
  };
}

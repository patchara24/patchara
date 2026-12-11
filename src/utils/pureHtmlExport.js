import {
  ALL_SYLLABUS_ASSIGNMENTS,
  LESSON_PLANS_S22107,
  NSSC_CURRICULUM_FRAMEWORKS,
  OFFICIAL_APPROVAL_MEMO,
  REAL_PDF_DOCUMENTS,
  SUPERVISION_EVALUATION,
  SYLLABUS_S22107,
  SYLLABUS_S23105,
} from '../data/realCurriculumData.js';
import { SCHOOL_LOGO_URL } from '../data/seedData.js';
import { DRIVE_FOLDERS_CONFIG } from './driveAlbums.js';
import { buildPureHtmlClientRuntimeJs } from './pureHtmlClientRuntime.js';
import {
  buildPureHtmlShellDocument,
  resolveAssetUrl,
  safeJsonForHtmlScript,
} from './pureHtmlIcons.js';

export function generatePureHtmlGoogleSitesPage(sourceState, options = {}) {
  const assetBaseUrl = String(options.assetBaseUrl ?? '').trim();
  const appsScriptUrl = String(options.appsScriptUrl ?? sourceState.sync.appsScriptUrl ?? '').trim();

  const homeBannerUrl =
    String(options.bannerUrlOverride ?? '').trim() ||
    resolveAssetUrl('/assets/aistudio/Nakhonsawan_Teacher_Banner_29300ee6.png', assetBaseUrl) ||
    resolveAssetUrl(sourceState.headerBannerUrl, assetBaseUrl);

  const dashboardBannerUrl =
    String(options.bannerUrlOverride ?? '').trim() ||
    resolveAssetUrl(sourceState.headerBannerUrl, assetBaseUrl);

  const avatarUrl =
    String(options.avatarUrlOverride ?? '').trim() ||
    resolveAssetUrl(sourceState.profile.avatarUrl, assetBaseUrl);

  const schoolLogoUrl = resolveAssetUrl(SCHOOL_LOGO_URL, assetBaseUrl);

  const normalizedTopics = sourceState.topics.map((topic) => ({
    ...topic,
    attachments: topic.attachments.map((att) => ({
      ...att,
      url: resolveAssetUrl(att.url, assetBaseUrl),
      embedUrl: att.embedUrl ? resolveAssetUrl(att.embedUrl, assetBaseUrl) : undefined,
    })),
  }));

  const resolvedPdfDocuments = REAL_PDF_DOCUMENTS.map((doc) => ({
    ...doc,
    url: resolveAssetUrl(doc.url, assetBaseUrl),
  }));

  const cleanSeedState = {
    ...sourceState,
    headerBannerUrl: dashboardBannerUrl,
    homeBannerUrl,
    schoolLogoUrl,
    pdfDocuments: resolvedPdfDocuments,
    scheduleReferenceUrl: resolveAssetUrl(sourceState.scheduleReferenceUrl, assetBaseUrl),
    profile: {
      ...sourceState.profile,
      avatarUrl,
    },
    topics: normalizedTopics,
    sync: {
      ...sourceState.sync,
      appsScriptUrl,
    },
  };

  const curriculumBundle = {
    pdfDocuments: resolvedPdfDocuments,
    syllabusS22107: {
      ...SYLLABUS_S22107,
      pdfUrl: resolveAssetUrl(SYLLABUS_S22107.pdfUrl, assetBaseUrl),
    },
    syllabusS23105: {
      ...SYLLABUS_S23105,
      pdfUrl: resolveAssetUrl(SYLLABUS_S23105.pdfUrl, assetBaseUrl),
    },
    lessonPlansS22107: LESSON_PLANS_S22107,
    supervision: SUPERVISION_EVALUATION,
    frameworks: NSSC_CURRICULUM_FRAMEWORKS,
    officialMemo: OFFICIAL_APPROVAL_MEMO,
    allAssignments: ALL_SYLLABUS_ASSIGNMENTS,
  };

  const pageTitle = `KM ${sourceState.profile.fullName} · ${sourceState.profile.schoolName}`;
  const pageDescription = `ระบบจัดการความรู้ (KM) ${sourceState.profile.fullName} ${sourceState.profile.schoolName} ภาคเรียนที่ 2 ปีการศึกษา 2569`;

  const seedJson = safeJsonForHtmlScript({
    state: cleanSeedState,
    config: {
      appsScriptUrl,
      embedMode: options.embedMode ?? 'google-sites',
    },
    curriculum: curriculumBundle,
    driveFolders: DRIVE_FOLDERS_CONFIG,
  });

  const clientScript = buildPureHtmlClientRuntimeJs();
  return buildPureHtmlShellDocument(pageTitle, pageDescription, seedJson, clientScript);
}

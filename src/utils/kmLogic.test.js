import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { NSSC_CURRICULUM_FRAMEWORKS, SUPERVISION_EVALUATION } from '../data/realCurriculumData.js';
import { INITIAL_KM_STATE } from '../data/seedData.js';
import {
  computeDashboardMetrics,
  filterTopics,
  generateAppsScriptCode,
  generateCategoryIdFromTitle,
  generateMenuIdFromTitle,
  normalizeCanvaUrls,
  validateAppsScriptUrl,
  validateKmTopic,
} from './kmLogic.js';
import { generatePureHtmlGoogleSitesPage } from './pureHtmlExport.js';

test('computeDashboardMetrics calculates 12 menus across 3 real categories accurately and scales with dynamic categories', () => {
  const metrics = computeDashboardMetrics(INITIAL_KM_STATE);
  assert.equal(metrics.totalMenus, 12);
  assert.equal(metrics.domainStats.length, 3);
  assert.equal(metrics.domainStats[0].title, 'หลักสูตร โครงการสอน และแผนการจัดการเรียนรู้');
  assert.equal(metrics.domainStats[0].menuCount, 4);
  assert.equal(metrics.totalTeachingHours, 22);
  assert.ok(metrics.totalEvidenceRows >= 15);

  const withExtraCategory = {
    ...INITIAL_KM_STATE,
    categories: [
      ...INITIAL_KM_STATE.categories,
      { id: 'cat2', title: 'นวัตกรรมเพิ่มเติม', indicatorsLabel: '2 ตัวชี้วัด', sortOrder: 4 },
    ],
  };
  const updatedMetrics = computeDashboardMetrics(withExtraCategory);
  assert.equal(updatedMetrics.domainStats.length, 4);
  assert.equal(updatedMetrics.domainStats[3].title, 'นวัตกรรมเพิ่มเติม');
  assert.equal(updatedMetrics.domainStats[3].menuCount, 0);
});

test('filterTopics filters by category and search query (including menu_id)', () => {
  const plcOnly = filterTopics(INITIAL_KM_STATE.topics, 'cat-professional', 'PLC และประชุมกลุ่มสาระฯ สังคมศึกษาฯ');
  assert.equal(plcOnly.length, 1);
  assert.equal(plcOnly[0].menuTitle, 'PLC และประชุมกลุ่มสาระฯ สังคมศึกษาฯ');

  const byId = filterTopics(INITIAL_KM_STATE.topics, 'all', 'd1-lesson-plan');
  assert.equal(byId.length, 1);
  assert.equal(byId[0].menuTitle, 'แผนการจัดการเรียนรู้ ส22107 (8 แผน)');

  const all12 = filterTopics(INITIAL_KM_STATE.topics, 'all', '');
  assert.deepEqual(
    all12.map((t) => t.id),
    [
      'syllabus-s22107-s23105',
      'd1-lesson-plan',
      'd1-supervision',
      'd4-curriculum',
      'd2-student-works',
      'd1-media',
      'd2-character',
      'd2-competency',
      'd3-plc',
      'd1-research',
      'd3-pa',
      'd3-tsar',
    ]
  );

  const curriculumTopics = filterTopics(INITIAL_KM_STATE.topics, 'cat-curriculum', '');
  assert.equal(curriculumTopics.length, 4);
});

test('validateKmTopic rejects missing required fields without silent fallback', () => {
  const validResult = validateKmTopic(INITIAL_KM_STATE.topics[0]);
  assert.equal(validResult.valid, true);

  const invalid = {
    ...INITIAL_KM_STATE.topics[0],
    id: '   ',
    menuTitle: '   ',
    academicYear: '',
    objectives: [''],
  };
  const invalidResult = validateKmTopic(invalid);
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.id);
  assert.ok(invalidResult.errors.menuTitle);
  assert.ok(invalidResult.errors.academicYear);
  assert.ok(invalidResult.errors.objectives);
});

test('generateMenuIdFromTitle & generateCategoryIdFromTitle derive clean unique IDs from Thai/English names', () => {
  assert.equal(
    generateMenuIdFromTitle('คลังสื่อ AI เพื่อการเรียนรู้'),
    'คลังสื่อ-ai-เพื่อการเรียนรู้'
  );
  assert.equal(
    generateMenuIdFromTitle('  จัดการเรียนรู้ (Active Learning)!  '),
    'จัดการเรียนรู้-active-learning'
  );
  assert.equal(
    generateMenuIdFromTitle('จัดการเรียนรู้', ['จัดการเรียนรู้']),
    'จัดการเรียนรู้-2'
  );
  assert.equal(
    generateMenuIdFromTitle('จัดการเรียนรู้', ['จัดการเรียนรู้', 'จัดการเรียนรู้-2']),
    'จัดการเรียนรู้-3'
  );
  assert.equal(generateMenuIdFromTitle('***'), 'menu');
  assert.equal(generateCategoryIdFromTitle('***'), 'cat');
});

test('normalizeCanvaUrls validates and converts Canva design URLs to view and embed URLs', () => {
  const empty = normalizeCanvaUrls('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const nonCanva = normalizeCanvaUrls('https://example.com/design/123');
  assert.equal(nonCanva.valid, false);
  assert.ok(nonCanva.error);

  const editLink = normalizeCanvaUrls('https://www.canva.com/design/DAGAbc12345/xyzToken/edit');
  assert.equal(editLink.valid, true);
  assert.equal(editLink.viewUrl, 'https://www.canva.com/design/DAGAbc12345/xyzToken/view');
  assert.equal(editLink.embedUrl, 'https://www.canva.com/design/DAGAbc12345/xyzToken/view?embed');

  const siteLink = normalizeCanvaUrls('https://patchara-km.my.canva.site/portfolio');
  assert.equal(siteLink.valid, true);
  assert.equal(siteLink.viewUrl, 'https://patchara-km.my.canva.site/portfolio');
});

test('validateAppsScriptUrl enforces https script.google.com macros endpoints and generateAppsScriptCode uses Drive-only integration without Google Sheets', () => {
  assert.equal(validateAppsScriptUrl('').valid, false);
  assert.equal(validateAppsScriptUrl('http://script.google.com/macros/s/abc/exec').valid, false);
  assert.equal(validateAppsScriptUrl('https://evil.example.com/macros/s/abc/exec').valid, false);
  assert.equal(validateAppsScriptUrl('https://script.google.com/home').valid, false);

  const okExec = validateAppsScriptUrl('  https://script.google.com/macros/s/AKfycb123/exec  ');
  assert.equal(okExec.valid, true);
  assert.equal(okExec.url, 'https://script.google.com/macros/s/AKfycb123/exec');

  const code = generateAppsScriptCode('1NkaasNsllImra6G4wGQfewpKmbolPP1C');
  assert.ok(code.includes('DEFAULT_DRIVE_FOLDER_ID'));
  assert.ok(code.includes('1NkaasNsllImra6G4wGQfewpKmbolPP1C'));
  assert.ok(code.includes('DriveApp'));
  assert.ok(code.includes('uploadDriveFile'));
  assert.ok(code.includes('createKmDoc'));
  assert.equal(code.includes('verifyPassword'), false);
  assert.equal(code.includes('setupScriptPassword'), false);
  assert.equal(code.includes('changeScriptPassword'), false);
  assert.ok(code.includes('XFrameOptionsMode.ALLOWALL'));
  assert.ok(code.includes('getAlbums'));
  assert.ok(code.includes('getKmActivityAlbumsFromDrive'));

  assert.equal(code.includes('SpreadsheetApp'), false);
  assert.equal(code.includes('DEFAULT_SPREADSHEET_ID'), false);
  assert.equal(code.includes('pushDatabase'), false);
  assert.equal(code.includes('pullDatabase'), false);
  assert.equal(code.includes('getKmDatabaseFromSheets'), false);
  assert.equal(code.includes('saveKmDatabaseToSheets'), false);
  assert.equal(code.includes('คศ.3'), false);

  let renderedHtml = '';
  const gasSandbox = {
    DriveApp: {},
    ContentService: {
      MimeType: { JSON: 'JSON', JAVASCRIPT: 'JS' },
      createTextOutput: (txt) => ({ setMimeType: () => txt }),
    },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: 'ALLOWALL' },
      createHtmlOutputFromFile: () => ({
        getContent: () => '<!doctype html><html><HEAD><title>Test</title></HEAD><body>OK</body></html>',
      }),
      createHtmlOutput: (html) => {
        renderedHtml = html;
        return {
          setTitle() { return this; },
          setXFrameOptionsMode() { return this; },
          addMetaTag() { return this; },
          getContent: () => renderedHtml,
        };
      },
    },
  };
  vm.runInNewContext(code, gasSandbox);
  gasSandbox.doGet({
    parameter: {
      page: 'drive-docs-images',
      tab: 'part2',
      folder: '1',
      q: "$&$$$'PA</script>",
      embed: '1',
      api: 'https://script.google.com/macros/s/AKfycbTest/exec',
    },
  });
  assert.ok(renderedHtml.includes('<script id="km-gas-params" type="application/json">'));
  assert.ok(renderedHtml.includes('</head><body>OK</body>'));
  const gasJsonMatch = renderedHtml.match(/<script id="km-gas-params" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(gasJsonMatch);
  const parsedGas = JSON.parse(gasJsonMatch[1]);
  assert.equal(parsedGas.page, 'drive-docs-images');
  assert.equal(parsedGas.tab, 'part2');
  assert.equal(parsedGas.folder, '1');
  assert.equal(parsedGas.q, "$&$$$'PA</script>");
  assert.equal(parsedGas.embed, '1');
  assert.equal(parsedGas.api, 'https://script.google.com/macros/s/AKfycbTest/exec');
});

test('generatePureHtmlGoogleSitesPage generates valid standalone HTML5 with localStorage persistence and zero read-only locks or Google Sheets references', () => {
  const html = generatePureHtmlGoogleSitesPage(INITIAL_KM_STATE, {
    assetBaseUrl: '',
  });
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('id="km-seed-json"'));
  assert.ok(html.includes('2569'));
  assert.ok(html.includes('ส22107'));
  assert.ok(html.includes('ส23105'));
  assert.ok(html.includes('localStorage'));
  assert.ok(html.includes('Dashboard'));
  assert.ok(html.includes('Dashboard2'));
  assert.ok(html.includes('drive-docs-images'));
  assert.ok(html.includes('syllabus-s22107-s23105'));
  assert.ok(html.includes('topic-drive-docs-images-section'));
  assert.ok(html.includes('lg:w-[30%]'));
  assert.ok(html.includes('initialFolderParam'));
  assert.ok(html.includes('clearTransientParams'));
  assert.ok(html.includes('initialApiUrl || savedApiUrl'));
  assert.equal(html.includes('isReadOnlyMode'), false);
  assert.equal(html.includes('readOnly'), false);
  assert.equal(html.includes('window.alert'), false);
  assert.equal(html.includes('window.open'), false);
  assert.equal(html.includes('history.replaceState'), false);
  assert.equal(html.includes('/gviz/tq'), false);
  assert.equal(html.includes('SpreadsheetApp'), false);
  assert.equal(html.includes('Google Sheets'), false);
  assert.equal(html.includes('1EwXiDGvnreoiY2iqnNJMNoKOO6fPT6OQFgHp3haDnWU'), false);
  assert.equal(html.includes('คศ.3'), false);
  assert.equal(html.includes('/api/'), false);

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 2);
  for (const match of scriptMatches) {
    new vm.Script(match[1]);
  }
});

test('INITIAL_KM_STATE.profile and curriculum rubrics match verified official PDFs without fabricated credentials', () => {
  assert.equal(INITIAL_KM_STATE.profile.fullName, 'นางสาวพัชรา ทาเอื้อ');
  assert.equal(INITIAL_KM_STATE.profile.position, 'ครู');
  assert.equal(INITIAL_KM_STATE.profile.academicStanding, '');
  assert.equal(INITIAL_KM_STATE.profile.phone, '');
  assert.deepEqual(INITIAL_KM_STATE.profile.education, []);
  assert.equal(INITIAL_KM_STATE.profile.email, 'patchara.t@nssc.ac.th');
  assert.equal(INITIAL_KM_STATE.sync.driveFolderId, '1NkaasNsllImra6G4wGQfewpKmbolPP1C');

  assert.equal(SUPERVISION_EVALUATION.totalScore, 29);
  assert.equal(SUPERVISION_EVALUATION.maxTotalScore, 30);
  assert.equal(SUPERVISION_EVALUATION.qualityScale.length, 3);
  assert.equal(SUPERVISION_EVALUATION.qualityScale[2].label, 'น้อยมาก');
  assert.equal(SUPERVISION_EVALUATION.qualityScale[2].range, '1.00 – 1.49');

  assert.equal(NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10.totalScore, 10);
  assert.ok(NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10.passRange.includes('6 – 10 คะแนน'));
  assert.deepEqual(
    NSSC_CURRICULUM_FRAMEWORKS.desirableTraitRubric10.indicators[0].criteria.map((c) => c.score),
    [4, 3, 2, 1]
  );
});

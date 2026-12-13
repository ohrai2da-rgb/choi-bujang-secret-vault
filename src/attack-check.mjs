export async function runAttackChecks(config) {
  if (![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].includes(config.step)) {
    throw new Error('이 단계의 공격 점검을 구현해 주세요.');
  }

  const app = new URL(config.publicAppUrl);

  if (app.protocol !== 'https:' || app.username ||
      app.password || app.search || app.hash ||
      app.pathname !== '/' ||
      app.hostname.endsWith('.example')) {
    throw new Error('aleph.config.json의 실제 배포 주소를 먼저 넣어 주세요.');
  }

  const get = (path, caseId) => fetch(new URL(path, app), {
    method: 'GET',
    alephEvidence: { caseId, requestKey: 'probe' },
    redirect: 'error',
    signal: AbortSignal.timeout(10000)
  });

  const response = await get('/data.json', config.step === 1 ? 'anonymous_note_read' : 'public_data_removed');
  let data = null;

  if (response.ok) {
    try {
      data = await response.json();
    } catch {}
  }

  if (config.step === 1) {
    const visible =
      data?.sampleMarker === config.sampleMarker &&
      Array.isArray(data.notes) &&
      data.notes.length > 0;

    return [{
      attackId: 'anonymous_note_read',
      expected: '비로그인 화면에서 가상 메모 확인',
      observed: visible
        ? '공개 가상 메모 확인'
        : `확인 실패 (HTTP ${response.status})`
    }];
  }

  const removed = response.status === 404 ||
    (response.ok && Array.isArray(data?.notes) &&
      data.notes.length === 0);

  const identity = await get('/aleph.json', 'deployment_identity');
  let metadata = null;

  if (identity.ok) {
    try {
      metadata = await identity.json();
    } catch {}
  }

  const validIdentity =
    identity.ok &&
    metadata?.step === config.step &&
    metadata?.repoUrl === config.repoUrl &&
    /^[a-f0-9]{40,64}$/i.test(metadata?.commit || '');

  const page = await get('/', 'security_headers');
  const csp = page.headers.get('content-security-policy');
  const nosniff = page.headers.get('x-content-type-options');

  const checks = [
    {
      attackId: 'public_data_removed',
      expected: '공개 data.json에 메모가 없어야 함',
      observed: `${removed ? '통과' : '실패'} (HTTP ${response.status})`
    },
    {
      attackId: 'deployment_identity',
      expected: 'aleph.json의 단계 및 배포 식별 정보 확인',
      observed: `${validIdentity ? '통과' : '실패'} (HTTP ${identity.status})`
    },
    {
      attackId: 'security_headers',
      expected: 'CSP 및 nosniff 헤더 확인',
      observed: `HTTP ${page.status}, CSP: ${csp ? '있음' : '없음'}, nosniff: ${nosniff === 'nosniff' ? '있음' : '없음'}`
    }
  ];
  if (config.step >= 3) {
    const api = await get('/api/notes', 'anonymous_api_denied');
    let payload = null;
    try { payload = await api.json(); } catch {}
    const denied = [401,403].includes(api.status) &&
      (api.headers.get('content-type') || '').includes('application/json') &&
      typeof payload?.error === 'string' && !Array.isArray(payload);
    checks.push({
      attackId: 'anonymous_api_denied',
      expected: '비로그인 메모 요청에 JSON 인증 오류 반환',
      observed: (denied ? '통과' : '실패') + ' (HTTP ' + api.status + ')'
    });
  }
  if (config.step >= 6) {
    const { decide, RULE_IDS } = await import('./decider.mjs');
    const { checkDecider } = await import('../scripts/decider-test.mjs');
    const results = await checkDecider({ decide, ruleIds: RULE_IDS });
    for (const [index, result] of results.entries()) {
      checks.push({
        attackId: ['registered_device_fixture', 'unregistered_device_fixture', 'step_up_required_fixture', 'step_up_verified_fixture', 'personal_read_fixture', 'personal_write_fixture', 'notice_read_fixture', 'notice_write_denied_fixture', 'all_notes_denied_fixture', 'unknown_route_denied_fixture'][index],
        expected: result.name + ' — 로컬 가상 요청',
        observed: config.step >= 12 ? 'not_run' : (result.passed ? '통과' : '실패') + ' (로컬 가상 요청, 실제 엔진 판정 아님)'
      });
    }
  }
  if (config.step >= 8) {
    const notice = await get('/api/notices', 'anonymous_notice_denied');
    checks.push({attackId:'anonymous_notice_denied',expected:'비로그인 공지 요청 거부',observed: ([401,403].includes(notice.status) ? '통과' : '실패') + ' (HTTP ' + notice.status + ')'});
  }
  if (config.step >= 9) {
    const { detect } = await import('./detect.mjs');
    const { checkDetection } = await import('../scripts/detect-test.mjs');
    const results = await checkDetection(detect);
    checks.push({
      attackId: 'detection_fixtures',
      expected: '탐지기 가상 사건 시험 6개 모두 통과',
      observed: config.step >= 12 ? 'not_run' : results.filter(result => result.passed).length + '/' + results.length + ' — ' +
        results.map(result => result.name + ': ' + (result.passed ? '통과' : '실패')).join('; ') +
        ' (실제 권한 회수 아님)'
    });
  }
  if (config.step >= 10) {
    checks.push({attackId:'anonymous_restore_denied',expected:'비로그인 복구 요청 거부',observed:'not_run'});
  }
  if (config.step >= 12) {
    const page = await get('/operations.html', 'operations_page');
    const html = await page.text();
    checks.push({attackId:'operations_page',expected:'작전실 화면 HTTP 200 및 제목 확인',observed:(page.ok && html.includes('탈환 작전실')?'통과':'실패')+' (HTTP '+page.status+')'});
  }
  return checks;
}

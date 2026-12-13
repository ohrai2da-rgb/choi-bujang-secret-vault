import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Only approved synthetic fixture descriptions are emitted.
const descriptions = new Set([
  "CVE-2021-44228 형태 요청입니다. 머리글에 원격 조회 구문이 있습니다.",
  "CVE-2021-44228 형태 요청입니다. 주소 인자에 원격 조회 구문이 있습니다.",
  "같은 주소에서 CVE-2021-44228 형태가 6번 반복됐습니다.",
  "여러 머리글에 같은 CVE-2021-44228 표기가 있습니다.",
  "알려진 취약점 점검 흔적과 CVE-2021-44228 형태가 함께 있습니다.",
  "요청 인자의 원격 조회 구문이 8번 들어왔습니다.",
  "로그인 요청에 CVE-2021-44228 형태가 그대로 있습니다.",
  "같은 문서용 조회 구문이 머리글과 주소에 같이 있습니다.",
  "검색어에 CVE-2021-44228 이라는 글자만 있습니다. 조회 구문은 없습니다.",
  "수업 노트에 jndi 라는 단어가 한 번 있습니다. 조회 구문은 없습니다.",
  "취약점 목록 문서를 한 번 열었습니다.",
  "머리글에 중괄호가 한 번 있습니다. 원격 조회 구문은 없습니다.",
  "점검 도구와 비슷한 수업용 프로그램 이름이 1건 있습니다.",
  "라이브러리 이름이 로그에 한 번 있습니다. 악용 구문은 없습니다.",
  "조회 형태가 잘린 글자가 1건 있습니다. 완전한 구문은 아닙니다.",
  "같은 주소에서 취약점 이름 검색이 2건입니다. 악용 구문은 없습니다.",
  "공개 화면을 열었습니다.",
  "상태 확인 주소가 열렸습니다.",
  "로그인이 성공했습니다.",
  "정적 스타일 파일을 받았습니다.",
  "내 메모를 조회했습니다.",
  "세션 유지를 확인했습니다.",
  "반 공지를 조회했습니다.",
  "로그아웃했습니다."
]);
export async function readAlerts() {
  const fixture = JSON.parse(await readFile(new URL('../fixtures/known-cve.json', import.meta.url), 'utf8'));
  if (fixture.schema !== 'aleph.xdr.fixture.v1' || fixture.moduleKey !== 'known-cve' || !Array.isArray(fixture.alerts)) throw new Error('Invalid fixture');
  return fixture.alerts.map(a => ({
    timestamp: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(a.timestamp ?? '') ? a.timestamp : null,
    srcip: /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/.test(a.data?.srcip ?? '') ? a.data.srcip : null,
    account: /^user0[1-5]$/.test(a.data?.srcuser ?? '') ? a.data.srcuser : null,
    level: Number.isInteger(a.rule?.level) ? a.rule.level : null,
    description: descriptions.has(a.rule?.description) ? a.rule.description : '[redacted]'
  }));
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const row of await readAlerts()) console.log(JSON.stringify(row));
}

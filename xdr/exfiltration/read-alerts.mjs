import { readFile } from 'node:fs/promises';
const fixture = JSON.parse(await readFile(new URL('../fixtures/exfiltration.json', import.meta.url), 'utf8'));
if (fixture.schema !== 'aleph.xdr.fixture.v1' || fixture.moduleKey !== 'exfiltration' || !Array.isArray(fixture.alerts)) throw new Error('Invalid fixture');
const descriptions = new Set([
  "10분 안에 자료 200건이 처음 보는 목적지로 나갔습니다.",
  "수업 시간 밖에 압축 파일이 처음 보는 주소로 나갔습니다.",
  "같은 목적지로 대용량 전송이 8번 반복됐습니다.",
  "평소에 쓰지 않던 포트로 자료 이름이 연속 전송됐습니다.",
  "처음 보는 목적지로 메모 묶음이 한 번에 나갔습니다.",
  "업무 시간 밖에 같은 목적지로 전송이 15번입니다.",
  "압축 파일 3개가 연속으로 처음 보는 주소에 올라갔습니다.",
  "짧은 시간에 자료실 전체가 외부 주소로 복사됐습니다.",
  "명령 통로로 큰 파일이 처음 보는 목적지에 반복 전송됐습니다.",
  "처음 보는 목적지 두 곳으로 같은 압축 파일이 나갔습니다.",
  "중간 크기 파일 1건이 평소와 다른 주소로 나갔습니다.",
  "전송량이 평소보다 한 번 높습니다. 목적지는 수업 자료 주소입니다.",
  "수업 시간에 압축 파일 1건을 만들었습니다. 외부 전송은 아직 없습니다.",
  "처음 보는 주소로 작은 파일이 2건 나갔습니다.",
  "자료 20건이 한 번에 읽힌 뒤 전송은 1건입니다.",
  "수업 끝 무렵 백업처럼 보이는 전송이 1건 있습니다.",
  "평소 목적지인데 파일 수가 한 번 늘었습니다.",
  "전송이 실패 1건으로 끝났습니다. 목적지는 처음 봅니다.",
  "명령 통로에 짧은 자료 이름이 3번 보였습니다. 큰 파일은 아닙니다.",
  "압축 파일을 연 뒤 일부만 다른 주소로 나갔습니다.",
  "내 메모 한 건을 읽었습니다.",
  "반 공지를 읽었습니다.",
  "수업 자료 주소로 작은 동기화가 끝났습니다.",
  "검색 결과 한 페이지를 받았습니다.",
  "화면 새로고침입니다.",
  "내 메모를 저장했습니다. 목적지는 자료실입니다.",
  "첨부 그림 한 장을 열었습니다.",
  "세션 확인입니다. 파일 전송은 없습니다.",
  "로그아웃했습니다.",
  "다음 수업 공지를 읽었습니다."
]);
for (const a of fixture.alerts) {
  const ip = a.data?.srcip;
  const account = a.data?.srcuser;
  console.log(JSON.stringify({
    timestamp: typeof a.timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.+-]+Z?$/.test(a.timestamp) ? a.timestamp : null,
    srcip: typeof ip === 'string' && /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/.test(ip) ? ip : null,
    account: typeof account === 'string' && /^(user\d{2}|admin01|svc-lab)$/.test(account) ? account : null,
    level: Number.isInteger(a.rule?.level) ? a.rule.level : null,
    description: descriptions.has(a.rule?.description) ? a.rule.description : '[redacted]'
  }));
}

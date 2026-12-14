import { readFile } from 'node:fs/promises';
const fixture = JSON.parse(await readFile(new URL('../fixtures/privilege.json', import.meta.url), 'utf8'));
if (fixture.schema !== 'aleph.xdr.fixture.v1' || fixture.moduleKey !== 'privilege' || !Array.isArray(fixture.alerts)) throw new Error('Invalid fixture');
const descriptions = new Set([
  "user01 이 원격 주소에서 관리자 그룹에 추가됐습니다.",
  "방금 관리자가 된 user01 이 관리자 명령을 실행했습니다.",
  "수업 시간 밖에 user02 가 처음 보는 주소에서 관리자 명령을 실행했습니다.",
  "평범한 계정 user03 이 관리자 그룹에 들어가고 곧바로 권한 명령을 실행했습니다.",
  "같은 주소에서 계정 4개가 관리자 그룹에 추가됐습니다.",
  "user05 세션이 관리자 권한으로 바뀌었고 요청 주소는 처음 봅니다.",
  "업무처럼 보이지 않는 시각에 관리자 그룹 추가와 명령 실행이 같이 있습니다.",
  "user07 이 다른 계정의 권한으로 관리자 명령을 실행했습니다.",
  "관리자 그룹에서 빠진 계정이 1분 뒤에 다시 관리자로 들어왔습니다.",
  "수업 시간에 권한 상승 창이 한 번 뜨고 취소됐습니다.",
  "user02 가 과제 그룹에 추가됐습니다. 관리자 그룹은 아닙니다.",
  "평소 주소에서 관리자 명령이 한 번 실행됐습니다.",
  "user04 가 자기 계정 종류를 조회한 뒤 변경은 없습니다.",
  "수업 중 권한 상승이 1건 있고 이어서 명령은 없습니다.",
  "새 로컬 그룹이 하나 만들어졌습니다. 멤버는 user06 한 명입니다.",
  "관리자 명령이 실패 1건으로 끝났습니다.",
  "그룹 목록을 읽은 뒤 수업 그룹 설명만 바뀌었습니다.",
  "user01 이 로그인했습니다.",
  "그룹 소속을 읽기만 했습니다.",
  "비밀번호를 변경했습니다.",
  "수업용 관리 계정 admin01 이 평소 주소에서 로그인했습니다.",
  "admin01 이 로그아웃했습니다.",
  "자기 세션 정보를 조회했습니다.",
  "자료실을 열었습니다.",
  "svc-lab 이 평소 예약 작업을 확인했습니다.",
  "로그아웃했습니다."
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

import { readFile } from 'node:fs/promises';
const fixture = JSON.parse(await readFile(new URL('../fixtures/persistence.json', import.meta.url), 'utf8'));
if (fixture.schema !== 'aleph.xdr.fixture.v1' || fixture.moduleKey !== 'persistence' || !Array.isArray(fixture.alerts)) throw new Error('Invalid fixture');
const descriptions = new Set([
  "서명 없는 새 서비스가 임시 폴더의 실행 파일을 가리킵니다.",
  "처음 보는 예약 작업이 임시 폴더의 프로그램을 수업 시간 밖에 실행합니다.",
  "시작 폴더에 평소 목록에 없는 프로그램이 추가됐습니다.",
  "원격 주소에서 서명 없는 서비스 등록이 연속으로 3건입니다.",
  "예약 작업 이름이 임의 문자열이고 실행 파일이 임시 폴더에 있습니다.",
  "서비스 실행 파일이 바뀌었고 서명이 없습니다.",
  "시작 프로그램과 예약 작업이 같은 임시 파일을 함께 가리킵니다.",
  "평소 목록에 없는 서비스가 다시 켜도 남도록 등록됐습니다.",
  "user01 이 수업 중 예약 작업을 하나 만들었습니다. 서명은 확인되지 않았습니다.",
  "시작 항목에 수업 도구 이름이 하나 있습니다. 서명은 아직 모릅니다.",
  "서비스 설명만 한 번 바뀌었습니다. 실행 파일은 그대로입니다.",
  "예약 작업이 하나 있고 실행 시각은 수업 시간입니다.",
  "임시 폴더에 실행 파일이 하나 생겼습니다. 서비스 등록은 없습니다.",
  "시작 폴더 변경이 1건입니다. 이어서 실행된 기록은 없습니다.",
  "예약 작업 이름이 수업 과제와 비슷하고 만든 사람은 user07 입니다.",
  "서비스가 한 번 멈췄다가 같은 파일로 다시 시작됐습니다.",
  "로그인했습니다.",
  "운영체제 업데이트 예약이 평소 시각에 그대로입니다.",
  "기존 수업 도구 서비스가 서명된 채로 실행 중입니다.",
  "시작 프로그램 목록을 읽기만 했습니다.",
  "정의 업데이트가 평소 저장소에서 끝났습니다.",
  "로그아웃했습니다.",
  "기존 예약 작업이 수업 자료 복사를 마쳤습니다.",
  "자료실 화면이 열렸습니다."
]);
for (const a of fixture.alerts) {
  const ip = a.data?.srcip;
  const account = a.data?.srcuser;
  console.log(JSON.stringify({
    timestamp: typeof a.timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.+-]+Z?$/.test(a.timestamp) ? a.timestamp : null,
    srcip: typeof ip === 'string' && /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d{1,3}$/.test(ip) ? ip : null,
    account: typeof account === 'string' && /^user\d{2}$/.test(account) ? account : null,
    level: Number.isInteger(a.rule?.level) ? a.rule.level : null,
    description: descriptions.has(a.rule?.description) ? a.rule.description : '[redacted]'
  }));
}

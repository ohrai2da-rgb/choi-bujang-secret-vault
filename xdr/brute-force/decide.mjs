const PATTERNS = Object.freeze({
  repeated: '반복 로그인 실패',
  spraying: '다중 계정 비밀번호 대입',
  uncertain: '불확실한 인증 실패',
  normal: '정상 인증 활동'
});
export function decide(alert) {
  const description = String(alert?.rule?.description ?? alert?.description ?? '');
  const level = Number(alert?.rule?.level ?? alert?.level ?? 0);
  const failed = /실패|failed|failure/i.test(description) || /여러 계정에 같은 비밀번호를 연속으로 넣었습니다/.test(description);
  const suspicious = /비밀번호|password|계정|account|로그인|login/i.test(description);
  const normal = /성공했습니다|로그아웃|세션 유지|화면이 열렸|상태가 유지|successful|logout/i.test(description);
  const recovered = /뒤에 성공|뒤 성공/i.test(description);
  let confidence = 0.1;
  let reason = PATTERNS.normal;
  if (failed && suspicious && level >= 10 && !recovered) {
    confidence = 0.9;
    reason = /여러 계정|다른 계정|계정 [0-9]+개|같은 비밀번호|multiple accounts/i.test(description) ? PATTERNS.spraying : PATTERNS.repeated;
  } else if (failed && level >= 5) {
    confidence = 0.65;
    reason = PATTERNS.uncertain;
  } else if (failed && !normal && !recovered) {
    confidence = 0.4;
    reason = PATTERNS.uncertain;
  }
  return { action: confidence >= 0.85 ? 'block' : confidence >= 0.5 ? 'alert' : 'record', confidence, reason };
}

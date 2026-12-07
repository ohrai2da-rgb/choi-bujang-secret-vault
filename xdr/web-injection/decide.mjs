const PATTERNS = Object.freeze({
  sql: 'SQL 주입 의심',
  script: '스크립트 주입 의심',
  path: '경로 이탈 의심',
  command: '명령 주입 의심',
  uncertain: '불확실한 웹 이벤트',
  normal: '정상 웹 활동'
});

export function decide(alert) {
  const description = String(alert?.rule?.description ?? alert?.description ?? '');
  const level = Number(alert?.rule?.level ?? alert?.level);
  const pattern = /명령/.test(description) ? PATTERNS.command
    : /경로 이탈|거슬러 올라가는/.test(description) ? PATTERNS.path
    : /스크립트/.test(description) ? PATTERNS.script
    : /SQL|데이터베이스/.test(description) ? PATTERNS.sql
    : null;
  // Classroom fixture metadata only; not a production request filter.
  if (pattern && level >= 10) return { action: 'block', confidence: 0.9, reason: pattern };
  if (!Number.isFinite(level) || level >= 5) return { action: 'alert', confidence: 0.65, reason: PATTERNS.uncertain };
  return { action: 'record', confidence: 0.1, reason: PATTERNS.normal };
}

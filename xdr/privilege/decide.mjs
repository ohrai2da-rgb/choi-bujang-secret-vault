const PATTERNS = Object.freeze([
  {
    "name": "unexpected_admin_membership",
    "condition": "승인되지 않은 관리자 그룹 변경이 확인된 경보",
    "confidence": 0.95,
    "evidence": "MITRE ATT&CK T1098 — 계정 권한 변경 감시"
  },
  {
    "name": "unexpected_privileged_activity",
    "condition": "비정상 관리자 권한 사용이 확인된 경보",
    "confidence": 0.95,
    "evidence": "MITRE ATT&CK T1078 — 정상 계정의 비정상 사용 감시"
  },
  {
    "name": "confirmed_privilege_escalation",
    "condition": "권한 상승 악용이 확인된 경보",
    "confidence": 0.95,
    "evidence": "MITRE ATT&CK T1068 — 권한 상승 악용 탐지"
  },
  {
    "name": "review_required",
    "condition": "권한 관련 이상 신호가 있으나 승인 여부나 맥락이 불명확함",
    "confidence": 0.6,
    "evidence": "MITRE ATT&CK T1068 / T1078 — 추가 확인 필요"
  },
  {
    "name": "normal_activity",
    "condition": "정상으로 확인된 계정 활동 또는 권한 변경 없는 조회",
    "confidence": 0.1,
    "evidence": "MITRE ATT&CK T1078 — 계정 사용 자체는 침해 증거가 아님"
  }
]);
export function decide(alert) {
  const level = alert?.rule?.level;
  const tags = Array.isArray(alert?.rule?.mitre) ? alert.rule.mitre : [];
  const relevant = tags.some(t => ['T1068','T1078','T1098'].includes(t));
  let pattern = PATTERNS[4];
  if (relevant && Number.isInteger(level) && level >= 10) {
    pattern = alert?.data?.group ? PATTERNS[0] : tags.includes('T1068') ? PATTERNS[2] : PATTERNS[1];
  } else if (relevant && Number.isInteger(level) && level >= 5) {
    pattern = PATTERNS[3];
  }
  const confidence = pattern.confidence;
  return { action: confidence >= 0.85 ? 'block' : confidence >= 0.5 ? 'alert' : 'record', confidence, reason: pattern.name };
}

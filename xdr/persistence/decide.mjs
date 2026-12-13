const PATTERNS = [
  {
    "name": "suspicious_service_change",
    "condition": "서명 없는 서비스 또는 승인되지 않은 서비스 변경과 높은 위험 경보가 함께 확인됨",
    "evidence": "MITRE ATT&CK T1543: 시스템 서비스 생성 및 변경 감시",
    "source": "https://attack.mitre.org/techniques/T1543/",
    "confidence": 0.95
  },
  {
    "name": "suspicious_scheduled_task",
    "condition": "평소 목록에 없는 예약 작업과 높은 위험 경보가 함께 확인됨",
    "evidence": "MITRE ATT&CK T1053: 예약 작업 생성 및 변경 감시",
    "source": "https://attack.mitre.org/techniques/T1053/",
    "confidence": 0.95
  },
  {
    "name": "suspicious_startup_change",
    "condition": "승인되지 않은 시작 항목 변경과 높은 위험 경보가 함께 확인됨",
    "evidence": "MITRE ATT&CK T1547: 시작 시 자동 실행 항목 변경 감시",
    "source": "https://attack.mitre.org/techniques/T1547/",
    "confidence": 0.95
  },
  {
    "name": "review_required",
    "condition": "변경 경보가 있으나 승인 여부 또는 위험 근거가 불충분함",
    "evidence": "T1543 및 T1053 관련 변경은 정상 관리 작업일 수도 있으므로 검토 필요",
    "confidence": 0.6
  },
  {
    "name": "normal_activity",
    "condition": "기존 승인 항목 또는 일반적인 정상 활동이며 위험 근거가 부족함",
    "evidence": "T1543 및 T1053 관련 활동 자체만으로 악성 여부를 확정할 수 없음",
    "confidence": 0.1
  }
];
export function decide(alert) {
  const level = Number(alert?.rule?.level);
  const tags = Array.isArray(alert?.rule?.mitre) ? alert.rule.mitre : [];
  const relevant = tags.some(t => ['T1543','T1053','T1547'].includes(t));
  const description = typeof alert?.rule?.description === 'string' ? alert.rule.description : '';
  let pattern = PATTERNS[4];
  if (relevant && level >= 10) {
    pattern = /시작 폴더|시작 프로그램|시작 항목/.test(description) ? PATTERNS[2] : tags.includes('T1053') ? PATTERNS[1] : PATTERNS[0];
  } else if (relevant && level >= 5) {
    pattern = PATTERNS[3];
  }
  const confidence = pattern.confidence;
  return {action: confidence >= 0.85 ? 'block' : confidence >= 0.5 ? 'alert' : 'record', confidence, reason: pattern.name};
}

const PATTERNS = [
  {
    "name": "suspicious_external_transfer",
    "condition": "미승인 외부 목적지로 비정상 전송이 확인된 경보",
    "confidence": 0.95,
    "evidence": "MITRE ATT&CK T1048 — 비인가 외부 전송 탐지"
  },
  {
    "name": "suspected_channel_exfiltration",
    "condition": "명령 통로를 통한 비인가 자료 전송이 확인된 경보",
    "confidence": 0.95,
    "evidence": "MITRE ATT&CK T1041 — 명령 통로를 통한 유출 탐지"
  },
  {
    "name": "suspicious_archive_transfer",
    "condition": "업무 시간 밖 비인가 압축 자료 전송이 확인된 경보",
    "confidence": 0.95,
    "evidence": "MITRE ATT&CK T1048 — 비인가 자료 반출 감시"
  },
  {
    "name": "review_required",
    "condition": "외부 전송 이상 신호가 있으나 승인 여부가 불명확함",
    "confidence": 0.6,
    "evidence": "MITRE ATT&CK T1041 / T1048 — 추가 확인 필요"
  },
  {
    "name": "normal_activity",
    "condition": "승인된 전송 또는 정상 활동으로 확인된 경보",
    "confidence": 0.1,
    "evidence": "MITRE ATT&CK T1041 / T1048 — 전송 자체는 유출 증거가 아님"
  }
];

export function decide(alert) {
  const level = alert?.rule?.level;
  const tags = Array.isArray(alert?.rule?.mitre) ? alert.rule.mitre : [];
  const description = typeof alert?.rule?.description === 'string' ? alert.rule.description : '';
  const relevant = tags.some(t => ['T1041', 'T1048'].includes(t));
  let pattern = PATTERNS[4];
  if (relevant && Number.isInteger(level) && level >= 10) {
    pattern = tags.includes('T1041') ? PATTERNS[1] : /압축 파일/.test(description) ? PATTERNS[2] : PATTERNS[0];
  } else if (relevant && Number.isInteger(level) && level >= 5) {
    pattern = PATTERNS[3];
  }
  const confidence = pattern.confidence;
  return { action: confidence >= 0.85 ? 'block' : confidence >= 0.5 ? 'alert' : 'record', confidence, reason: pattern.name };
}

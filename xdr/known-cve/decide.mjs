const PATTERNS = [
  {
    "name": "confirmed_remote_lookup",
    "condition": "요청 머리글 또는 인자에서 완전한 원격 조회 형태가 확인되고 취약점 악용 경보와 일치",
    "evidence": "CVE-2021-44228: 신뢰하지 않는 입력의 원격 조회 위험",
    "source": "https://nvd.nist.gov/vuln/detail/CVE-2021-44228",
    "confidence": 0.95
  },
  {
    "name": "possible_exploitation",
    "condition": "취약점 점검 흔적 또는 불완전한 조회 형태가 경보에 표시되지만 명확한 악용 형태는 확인되지 않음",
    "evidence": "MITRE ATT&CK T1190: 공개 서비스 취약점 악용 의심 신호는 추가 확인 필요",
    "source": "https://attack.mitre.org/techniques/T1190/",
    "confidence": 0.6
  },
  {
    "name": "insufficient_evidence",
    "condition": "정상 서비스 이용 또는 악용을 뒷받침하는 신호 없음",
    "evidence": "CVE-2021-44228 이름이나 일반적인 서비스 접근만으로 악용을 확정할 수 없음",
    "source": "https://nvd.nist.gov/vuln/detail/CVE-2021-44228",
    "confidence": 0.1
  }
];

export function decide(alert) {
  const rule = alert?.rule;
  const level = Number(rule?.level);
  const technique = Array.isArray(rule?.mitre) && rule.mitre.includes('T1190');
  const fields = [alert?.data?.useragent, alert?.data?.url];
  const lookup = fields.some(value => typeof value === 'string' && /\$\{jndi:[a-z]+:\/\/[^}\s]+\}/i.test(value));
  const pattern = technique && level >= 10 && lookup ? PATTERNS[0]
    : lookup || (technique && level >= 5) ? PATTERNS[1] : PATTERNS[2];
  const confidence = pattern.confidence;
  return { action: confidence >= 0.85 ? 'block' : confidence >= 0.5 ? 'alert' : 'record', confidence, reason: pattern.name };
}

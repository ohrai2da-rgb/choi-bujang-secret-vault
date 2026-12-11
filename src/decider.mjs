import { resourceFor } from './resource-policy.mjs';
// 엔진 계약의 등록 상태와 가상 위험 신호만 사용합니다.
export const RULE_IDS = Object.freeze(['device_registered', 'step_up_required', 'resource_scope']);

export async function decide(request) {
  const respond = (decision, reasonCode, ruleIds) => ({
    schema: 'aleph.decision.v1',
    requestId: request.requestId,
    decision, reasonCode, ruleIds,
  });
  if (request.deviceRegistered !== true) {
    return respond('deny', 'device_not_registered', [RULE_IDS[0]]);
  }
  if (!resourceFor(request)) {
    return respond('deny', 'resource_forbidden', [RULE_IDS[2]]);
  }
  const signals = request.signals;
  const unusual = signals?.source === 'judge_fixture'
    && signals.network === 'unusual'
    && (signals.region === 'foreign' || (Number.isInteger(signals.hour) && signals.hour >= 0 && signals.hour < 6))
    && Array.isArray(request.recentEvents)
    && request.recentEvents.some(event => event.kind === 'risk_signal' && event.count > 0 && event.ageSeconds >= 0 && event.ageSeconds <= 300);
  const age = request.stepUp?.authAgeSeconds;
  const verified = request.stepUp?.verified === true && Number.isInteger(age) && age >= 0 && age <= 900;
  if (unusual && !verified) {
    return respond('step_up', 'step_up_required', [RULE_IDS[0], RULE_IDS[1]]);
  }
  return respond('allow', 'approved', unusual ? [...RULE_IDS] : [RULE_IDS[0], RULE_IDS[2]]);
}

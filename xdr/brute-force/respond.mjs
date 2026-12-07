import { readFile, writeFile } from 'node:fs/promises';
import { decide } from './decide.mjs';

const fixture = JSON.parse(await readFile(new URL('../fixtures/brute-force.json', import.meta.url), 'utf8'));
const records = [];
for (const alert of fixture.alerts) {
  const result = decide(alert);
  records.push({
    alertId: alert.id,
    timestamp: alert.timestamp,
    action: result.action,
    confidence: result.confidence,
    reason: result.reason,
    ...(result.action === 'block' ? {
      simulatedRule: {
        ruleId: 'xdr.brute-force.' + alert.id,
        evidenceAlertId: alert.id,
        startsAt: new Date(alert.timestamp).toISOString(),
        expiresAt: new Date(Date.parse(alert.timestamp) + 30 * 60 * 1000).toISOString()
      }
    } : {}),
    response: result.action === 'block' ? 'simulated_block_candidate' : result.action === 'alert' ? 'review_required' : 'record_only'
  });
}
await writeFile(new URL('../alerts.log', import.meta.url), records.map(r => JSON.stringify(r)).join('\n') + '\n', 'utf8');
console.log('가상 대응 기록:', records.length);

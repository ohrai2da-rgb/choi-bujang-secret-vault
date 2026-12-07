import { readFile, writeFile } from 'node:fs/promises';
import { decide } from './decide.mjs';

const fixture = JSON.parse(await readFile(new URL('../fixtures/web-injection.json', import.meta.url), 'utf8'));
const log = new URL('../alerts.log', import.meta.url);
const previous = await readFile(log, 'utf8');
const retained = previous.split(/\r?\n/).filter(Boolean).filter(line => JSON.parse(line).moduleKey !== 'web-injection');
const records = fixture.alerts.map(alert => {
  const result = decide(alert);
  return {
    moduleKey: 'web-injection',
    alertId: alert.id,
    timestamp: alert.timestamp,
    ...result,
    ...(result.action === 'block' ? { simulatedRule: {
      ruleId: 'xdr.web-injection.' + alert.id,
      evidenceAlertId: alert.id,
      startsAt: new Date(alert.timestamp).toISOString(),
      expiresAt: new Date(Date.parse(alert.timestamp) + 30 * 60000).toISOString()
    }} : {}),
    response: result.action === 'block' ? 'simulated_block_candidate' : result.action === 'alert' ? 'review_required' : 'record_only'
  };
});
await writeFile(log, [...retained, ...records.map(r => JSON.stringify(r))].join('\n') + '\n', 'utf8');
console.log('가상 대응 기록:', records.length);

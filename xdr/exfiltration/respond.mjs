import { readFile, writeFile } from 'node:fs/promises';
import { decide } from './decide.mjs';

const fixture = JSON.parse(await readFile(new URL('../fixtures/exfiltration.json', import.meta.url), 'utf8'));
const log = new URL('../alerts.log', import.meta.url);
const previous = await readFile(log, 'utf8');
const retained = previous.split(/\r?\n/).filter(Boolean).filter(line => JSON.parse(line).moduleKey !== 'exfiltration');
const records = fixture.alerts.map(alert => {
  const result = decide(alert);
  // Fixture-only proposals; no verified mapping from fixture accounts to engine sessions.
  if (result.action === 'block' && (!Array.isArray(alert.rule?.mitre) || !alert.rule.mitre.some(t => ['T1041','T1048'].includes(t)) || alert.rule.level < 10)) throw new Error('Unverified block candidate');
  return {
    moduleKey: 'exfiltration',
    alertId: alert.id,
    timestamp: alert.timestamp,
    ...result,
    ...(result.action === 'block' ? { simulatedRule: {
      ruleId: 'xdr.exfiltration.' + alert.id,
      evidenceAlertId: alert.id,
      startsAt: new Date(alert.timestamp).toISOString(),
      expiresAt: new Date(Date.parse(alert.timestamp) + 30 * 60000).toISOString()
    }} : {}),
    response: result.action === 'block' ? 'simulated_block_candidate' : result.action === 'alert' ? 'review_required' : 'record_only'
  };
});
await writeFile(log, [...retained, ...records.map(r => JSON.stringify(r))].join('\n') + '\n', 'utf8');
console.log('가상 대응 기록:', records.length);

import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
export async function readAlerts() {
  const fixture = JSON.parse(await readFile(new URL('../fixtures/brute-force.json', import.meta.url), 'utf8'));
  if (fixture.schema !== 'aleph.xdr.fixture.v1' || fixture.moduleKey !== 'brute-force' || !Array.isArray(fixture.alerts)) throw new Error('Invalid fixture');
  return fixture.alerts.map(a => ({
    timestamp: a.timestamp,
    srcip: a.data?.srcip,
    srcuser: a.data?.srcuser,
    level: a.rule?.level,
    description: a.rule?.description
  }));
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const row of await readAlerts()) console.log(JSON.stringify(row));
}

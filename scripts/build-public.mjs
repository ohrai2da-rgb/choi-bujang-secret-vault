import { copyFile, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { deploymentIdentity } from './deployment-identity.mjs';

const root = resolve(import.meta.dirname, '..');
const source = resolve(root, 'data.json');
const output = resolve(root, 'public', 'data.json');
const config = JSON.parse(await readFile(resolve(root, 'aleph.config.json'), 'utf8'));
await mkdir(resolve(root, 'public'), { recursive: true });
if (config.step === 1) {
  const data = JSON.parse(await readFile(source, 'utf8'));
  if (!Array.isArray(data.notes)) throw new Error('자료 형식 오류');
  await copyFile(source, output);
} else {
  await rm(output, { force: true });
}
if (!process.argv.includes('--local')) {
  const identity = deploymentIdentity(process.env, config);
  await writeFile(resolve(root, 'public', 'aleph.json'),
    `${JSON.stringify(identity, null, 2)}\n`, 'utf8');
  console.log('배포 저장소·커밋·주소를 public/aleph.json에 기록했습니다.');
}

const authUrl = process.env.SUPABASE_URL;
const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!process.argv.includes('--local')) {
  if (!authUrl || !publicKey?.startsWith('sb_publishable_')) throw new Error('Missing public auth configuration');
  await copyFile(resolve(root, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js'), resolve(root, 'public/supabase-sdk.js'));
  await writeFile(resolve(root, 'public/auth-config.js'), 'export const url = ' + JSON.stringify(authUrl) + ';\nexport const publishableKey = ' + JSON.stringify(publicKey) + ';\n');
}

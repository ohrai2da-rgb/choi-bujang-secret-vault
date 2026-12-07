const { createClient } = globalThis.supabase;
import { url, publishableKey } from './auth-config.js';
const client = createClient(url, publishableKey);
const form = document.querySelector('#login');
const logout = document.querySelector('#logout');
const status = document.querySelector('#auth-status');
const list = document.querySelector('#notes');
let generation = 0;
async function loadNotes(session, current) {
  try {
    const response = await fetch('/api/notes', { headers: { Authorization: 'Bearer ' + session.access_token }, cache: 'no-store' });
    if (!response.ok) throw new Error('자료를 읽을 수 없습니다.');
    const data = await response.json();
    if (current !== generation) return;
    list.replaceChildren(...data.notes.map(note => {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      const body = document.createElement('span');
      title.textContent = note.title;
      body.textContent = note.content;
      item.append(title, body);
      return item;
    }));
  } catch { if (current === generation) list.textContent = '자료를 불러오지 못했습니다.'; }
}
client.auth.onAuthStateChange((_event, session) => {
  const current = ++generation;
  list.replaceChildren();
  if (session) void loadNotes(session, current);
  form.hidden = Boolean(session);
  logout.hidden = !session;
  status.textContent = session ? '로그인되었습니다.' : '로그아웃 상태입니다.';
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const email = form.elements.email.value;
  const password = form.elements.password.value;
  try {
    const { error } = await client.auth.signInWithPassword({ email, password });
    status.textContent = error ? '로그인 실패: 이메일 또는 비밀번호를 확인하세요.' : '로그인되었습니다.';
  } catch { status.textContent = '로그인 연결에 실패했습니다.'; }
  finally { form.elements.password.value = ''; }
});
logout.addEventListener('click', async () => {
  const { error } = await client.auth.signOut();
  if (error) status.textContent = '로그아웃에 실패했습니다.';
});

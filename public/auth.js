import { createClient } from './supabase-sdk.js';
import { url, publishableKey } from './auth-config.js';
const client = createClient(url, publishableKey);
const form = document.querySelector('#login');
const logout = document.querySelector('#logout');
const status = document.querySelector('#auth-status');
client.auth.onAuthStateChange((_event, session) => {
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

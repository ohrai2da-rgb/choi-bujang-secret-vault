const { createClient } = globalThis.supabase;
import { url, publishableKey } from './auth-config.js';
const client = createClient(url, publishableKey);
const form = document.querySelector('#login');
const logout = document.querySelector('#logout');
const status = document.querySelector('#auth-status');
const list = document.querySelector('#notes');
let generation = 0;
let activeSession = null;
const editor = document.createElement('form');
editor.hidden = true;
editor.innerHTML = '<h2>메모 추가</h2><label>제목 <input name="title" required maxlength="200"></label><label>내용 <textarea name="body" maxlength="10000"></textarea></label><button>추가</button>';
list.before(editor);
async function mutate(method,id,payload) {
  const session=activeSession;
  if(!session) return;
  const current=generation;
  try {
    const response=await fetch('/api/notes'+(id?'/'+encodeURIComponent(id):''),{method,headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined});
    if(!response.ok) throw new Error();
    if(current===generation){status.textContent='저장되었습니다.';await loadNotes(session,current);return true;}
  } catch {if(current===generation) status.textContent='메모 처리에 실패했습니다.';}
}
editor.addEventListener('submit',async e=>{e.preventDefault();if(await mutate('POST',null,{title:editor.elements.title.value,body:editor.elements.body.value})) editor.reset();});
async function loadNotes(session, current) {
  try {
    const response = await fetch('/api/notes', { headers: { Authorization: 'Bearer ' + session.access_token }, cache: 'no-store' });
    if (!response.ok) throw new Error('자료를 읽을 수 없습니다.');
    const data = await response.json();
    if (current !== generation) return;
    list.replaceChildren(...data.map(note => {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      const body = document.createElement('span');
      title.textContent = note.title;
      body.textContent = note.body;
      const edit=document.createElement('button');
      edit.textContent='수정';
      edit.onclick=()=>{const t=prompt('제목',note.title);if(t===null)return;const b=prompt('내용',note.body);if(b!==null)void mutate('PUT',note.id,{title:t,body:b});};
      const del=document.createElement('button');
      del.textContent='삭제';
      del.onclick=()=>{if(confirm('이 메모를 삭제할까요?'))void mutate('DELETE',note.id);};
      item.append(title, body, document.createElement('br'),edit,del);
      return item;
    }));
  } catch { if (current === generation) list.textContent = '자료를 불러오지 못했습니다.'; }
}
client.auth.onAuthStateChange((_event, session) => {
  const current = ++generation;
  activeSession=session;
  editor.hidden=!session;
  if(!session) editor.reset();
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

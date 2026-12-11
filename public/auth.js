const form = document.querySelector('#login');
const logout = document.querySelector('#logout');
const status = document.querySelector('#auth-status');
const list = document.querySelector('#notes');
let generation = 0;
let activeSession = null;
let deviceVerified = false;
let deviceTimer;
const deviceStatus=document.querySelector('#device-status');
const devicePanel=document.createElement('section');
devicePanel.hidden=true;
devicePanel.innerHTML='<p>승인된 인증기로 확인해야 자료를 열 수 있습니다.</p><button type="button" data-action="register">기기 등록 요청</button> <button type="button" data-action="authenticate">승인 기기 인증</button><p>오프라인에서는 보호 자료를 열 수 없습니다.</p>';
list.before(devicePanel);
function lockDevice(){clearTimeout(deviceTimer);deviceVerified=false;editor.hidden=true;restoreButton.hidden=true;list.replaceChildren();devicePanel.hidden=!activeSession;deviceStatus.textContent='기기 승인 상태: 인증 필요';}
const decode64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function deviceRequest(session,payload){const r=await fetch('/api/device',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify(payload)});const data=await r.json();if(!r.ok)throw new Error(data.error||'DEVICE_ERROR');return data;}
devicePanel.addEventListener('click',async e=>{const action=e.target.dataset.action;if(!action||!activeSession)return;const session=activeSession,current=generation;const buttons=devicePanel.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);try{const registration=action==='register';const prefix=registration?'registration':'authentication';const {challengeId,options}=await deviceRequest(session,{action:prefix+'-options'});options.challenge=decode64(options.challenge);if(registration){options.user.id=decode64(options.user.id);options.excludeCredentials=(options.excludeCredentials||[]).map(x=>({...x,id:decode64(x.id)}));}else{options.allowCredentials=(options.allowCredentials||[]).map(x=>({...x,id:decode64(x.id)}));}const credential=await (registration?navigator.credentials.create({publicKey:options}):navigator.credentials.get({publicKey:options}));if(!credential||typeof credential.toJSON!=='function')throw new Error('BROWSER_NOT_SUPPORTED');const result=await deviceRequest(session,{action:prefix+'-verify',challengeId,response:credential.toJSON()});if(current!==generation)return;if(registration){deviceStatus.textContent='기기 승인 상태: 관리자 승인 대기';}else if(result.verified===true){deviceVerified=true;devicePanel.hidden=true;editor.hidden=false;restoreButton.hidden=false;deviceStatus.textContent='기기 승인 상태: 서버 인증 완료';deviceTimer=setTimeout(lockDevice,900000);await loadNotes(session,current);}}catch(err){if(current===generation)deviceStatus.textContent='기기 확인 실패: '+(err.message==='DEVICE_NOT_APPROVED'?'관리자 승인 필요': '인증 요청을 확인하세요.');}finally{buttons.forEach(b=>b.disabled=false);}});
const editor = document.createElement('form');
editor.hidden = true;
editor.innerHTML = '<h2>메모 추가</h2><label>제목 <input name="title" required maxlength="200"></label><label>내용 <textarea name="body" maxlength="10000"></textarea></label><button>추가</button>';
list.before(editor);
const restoreButton=document.createElement('button');
restoreButton.type='button';
restoreButton.textContent='복구 시험용 메모 복구';
restoreButton.hidden=true;
editor.after(restoreButton);
restoreButton.onclick=async()=>{
  const session=activeSession,current=generation;
  if(!session||!deviceVerified)return;
  restoreButton.disabled=true;
  try{
    const response=await fetch('/api/restore',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({id:'f4dbe1fe-4909-4e3a-a526-8bea32838042'})});
    const result=await response.json();
    if(current!==generation)return;
    status.textContent='복구 응답: HTTP '+response.status+' '+(result.error||'복구 완료');
    if(response.ok)await loadNotes(session,current);
  }catch{if(current===generation)status.textContent='복구 요청 실패';}
  finally{restoreButton.disabled=false;}
};
async function mutate(method,id,payload) {
  const session=activeSession;
  if(!session||!deviceVerified) return;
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
    if(response.status===403 && current===generation){lockDevice();return;}
    if (!response.ok) throw new Error('자료를 읽을 수 없습니다.');
    const data = await response.json();
    if (current !== generation || !deviceVerified) return;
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
const sessionKey='aleph-session-v2';
let refreshTimer;
function setSession(session) {
  clearTimeout(refreshTimer);
  const current=++generation;
  activeSession=session;
  sessionStorage.removeItem(sessionKey);
  lockDevice();
  if(!session) editor.reset();
  list.replaceChildren();
  form.hidden=Boolean(session);
  logout.hidden=!session;
  status.textContent=session?'로그인되었습니다.':'로그아웃 상태입니다.';
  if(session) {
    devicePanel.hidden=false;
    refreshTimer=setTimeout(()=>void refresh(session,current),Math.max(1000,session.expires_at*1000-Date.now()-60000));
  }
}
async function authRequest(payload,session) {
  const response=await fetch('/api/auth',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.access_token}:{})},body:JSON.stringify(payload)});
  if(!response.ok) throw new Error('AUTH_FAILED');
  return response.json();
}
async function refresh(session,current) {
  try {
    const next=await authRequest({action:'refresh',refresh_token:session.refresh_token});
    if(current===generation) setSession(next);
  } catch {if(current===generation) setSession(null);}
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=form.querySelector('button');
  button.disabled=true;
  try {setSession(await authRequest({action:'login',email:form.elements.email.value,password:form.elements.password.value}));}
  catch {status.textContent='로그인 실패: 이메일 또는 비밀번호를 확인하세요.';}
  finally {form.elements.password.value='';button.disabled=false;}
});
logout.addEventListener('click',async ()=>{
  const session=activeSession;
  setSession(null);
  if(session) try {await authRequest({action:'logout'},session);}
  catch {status.textContent='로컬 로그아웃 완료. 서버 세션 종료를 확인하지 못했습니다.';}
});
setSession(null);

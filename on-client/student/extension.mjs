// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
function createStage22StudentView() {
  return {
    renderIdentity(input) { const root=document.createElement('div'); const {me,devices,sessions}=input??{}; const dl={compliant:'보안 기준 충족',noncompliant:'보안 기준 미충족',unknown:'확인 불가'}; const sl={active:'활성',expired:'만료',revoked:'철회됨',unknown:'확인 불가'}; const text=v=>typeof v==='string'&&v.trim()?v:'확인 불가'; function add(p,t,v){const e=document.createElement(t);e.textContent=v;p.appendChild(e);return e;} function section(title,r,draw){const a=document.createElement('section');root.appendChild(a);add(a,'h4',title);const modes={connected:'연결됨',demo:'예제 자료 (실제 연결 아님)',disconnected:'연결 없음',unknown:'확인 불가'};add(a,'p','연결 모드: '+(modes[r?.mode]??'확인 불가')+' ('+text(r?.mode)+')');if(r?.status==='loading'){add(a,'p','불러오는 중');}else if(r?.status==='error'){add(a,'p','연결 실패: '+text(r?.error?.message));}else if(r?.status==='ok'){draw(a,r.data);}else{add(a,'p','확인 불가');}} section('현재 로그인 사용자·기기·세션',me,(a,d)=>{add(a,'p','사용자 이름: '+text(d?.user?.label));add(a,'p','사용자 ID: '+text(d?.user?.id));add(a,'p','현재 기기: '+text(d?.device?.label));add(a,'p','기기 ID: '+text(d?.device?.id));add(a,'p','기기 상태: '+((dl[d?.device?.status]??'확인 불가')+' ('+text(d?.device?.status)+')'));add(a,'p','세션 ID: '+text(d?.session?.id));add(a,'p','세션 상태: '+((sl[d?.session?.status]??'확인 불가')+' ('+text(d?.session?.status)+')'));});section('내 기기 목록',devices,(a,d)=>{if(!Array.isArray(d)){add(a,'p','확인 불가 (응답 형식 불일치)');return;}if(!d.length)add(a,'p','조회된 기기 없음');for(const x of d)add(a,'p',text(x?.label)+' / ID: '+text(x?.id)+' / '+((dl[x?.status]??'확인 불가')+' ('+text(x?.status)+')'));});section('내 세션 목록',sessions,(a,d)=>{if(!Array.isArray(d)){add(a,'p','확인 불가 (응답 형식 불일치)');return;}if(!d.length)add(a,'p','조회된 세션 없음');for(const x of d)add(a,'p','세션 ID: '+text(x?.id)+' / '+((sl[x?.status]??'확인 불가')+' ('+text(x?.status)+')'));});return root;},
    renderDecision(input) { const {status,mode,data,error,appId}=input??{};const root=document.createElement('section');const text=v=>typeof v==='string'&&v.trim()?v:'확인 불가';function add(t,v){const e=document.createElement(t);e.textContent=v;root.appendChild(e);}add('h4','업무 앱 접근 판정');const modes={connected:'연결됨',demo:'예제 자료 (실제 연결 아님)',disconnected:'연결 없음',unknown:'확인 불가'};add('p','연결 모드: '+(modes[mode]??'확인 불가'));add('p','업무 앱 ID: '+text(appId??data?.appId));if(status==='idle'){add('p','앱을 골라 접속을 요청하세요');return root;}if(status==='loading'){add('p','판정 확인 중');return root;}if(status==='error'){add('p','요청 실패: '+text(error?.message));add('p','접근 거부 판정이 아닙니다. 판정 확인 불가(unknown)');return root;}if(status!=='ok'){add('p','판정 확인 불가(unknown)');return root;}const labels={allow:'접근 허용(allow)',deny:'접근 거부(deny)',challenge:'추가 인증 또는 확인 필요(challenge)',unknown:'판정 확인 불가(unknown)'};const raw=data?.decision;const decision=Object.hasOwn(labels,raw)?raw:'unknown';add('p','판정: '+labels[decision]);add('p','원래 코드: '+text(raw));add('p','판정 이유: '+text(data?.reason));add('p','판정 시각: '+text(data?.checkedAt));if(decision==='allow')add('p','정책상 접근 허용이며 실제 앱 접속 성공을 보장하지 않습니다.');if(decision==='challenge')add('p','추가 확인 절차를 이 앱이 대신 수행하지 않습니다.');if(decision==='unknown')add('p','접근이 허용된 것으로 판단할 수 없습니다.');return root; },
    renderEvents(input){const {status,mode,data,error}=input??{};const root=document.createElement('section');const txt=v=>typeof v==='string'&&v.trim()?v:'확인 불가';function add(p,t,v){const n=document.createElement(t);n.textContent=v??'';p.appendChild(n);return n;}add(root,'h4','본인의 최근 40건 보안 기록');add(root,'p','기존 접속 기록 및 저장된 XDR 경보만 표시합니다. 전체 직원 기록이나 실시간 탐지가 아닙니다.');const modes={demo:'예제 자료',connected:'연결됨',disconnected:'연결 없음',unknown:'확인 불가'};add(root,'p','연결 모드: '+(modes[mode]??'확인 불가'));if(status==='loading'){add(root,'p','불러오는 중');return root;}if(status==='error'){add(root,'p','기록을 불러오지 못했습니다: '+txt(error?.message));if(error?.code==='CONTRACT_MISMATCH')add(root,'p','응답 계약 불일치: 확인 불가 (CONTRACT_MISMATCH)');return root;}if(status!=='ok'||!Array.isArray(data)){add(root,'p','기록 확인 불가');return root;}const rows=[...data].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,40);const kinds={access:'접속 기록',xdr:'XDR 경보'};const access={allowed:'접속 허용',denied:'접속 거부',unknown:'확인 불가'};const session={active:'활성',expired:'만료',revoked:'철회됨',unknown:'확인 불가'};const device={compliant:'보안 기준 충족',noncompliant:'보안 기준 미충족',unknown:'확인 불가'};const label=(map,v)=>(Object.hasOwn(map,v)?map[v]:'확인 불가')+'('+txt(v??'unknown')+')';const app=e=>e.appId??'';const appLabel=v=>v||'앱 확인 불가';const filters=add(root,'div');function select(name,values,display){const l=add(filters,'label',name+' ');const f=add(l,'select');f.setAttribute('aria-label',name);const all=add(f,'option','전체');all.value='all';for(const v of new Set(values)){const o=add(f,'option',display(v));o.value=v;}f.value='all';return f;}const k=select('기록 종류',rows.map(e=>e.kind),v=>label(kinds,v));const a=select('업무 앱',rows.map(app),appLabel);const ac=select('접속 상태',rows.map(e=>e.state.access),v=>label(access,v));const count=add(root,'p');const list=add(root,'div');const detail=add(root,'section');function show(e){detail.textContent='';detail.setAttribute('data-student-event-detail',e.id);add(detail,'h4','사건 상세: '+txt(e.id));add(detail,'p','업무 앱: '+appLabel(e.appId));for(const [title,items] of [['근거(evidence)',e.evidence],['규칙(rules)',e.rules]]){add(detail,'h5',title);if(!items.length)add(detail,'p','정보 없음');for(const item of items)add(detail,'p',txt(item.id)+': '+txt(item.text));}add(detail,'p','접속 상태: '+label(access,e.state.access));add(detail,'p','세션 상태: '+label(session,e.state.session));add(detail,'p','기기 상태: '+label(device,e.state.device));if(Array.isArray(e.supportedActions)&&e.supportedActions.length){add(detail,'p','조치 실행 연결은 준비 중입니다. 아직 지원하지 않습니다.');for(const action of e.supportedActions){const b=add(detail,'button',action+' 미지원');b.type='button';b.disabled=true;b.setAttribute('aria-label',action+' 미지원');}}}function draw(){list.textContent='';detail.textContent='';detail.removeAttribute('data-student-event-detail');const visible=rows.filter(e=>(k.value==='all'||e.kind===k.value)&&(a.value==='all'||app(e)===a.value)&&(ac.value==='all'||e.state.access===ac.value));count.textContent='표시 '+visible.length+'건 / 받은 기록 '+rows.length+'건';if(!visible.length){add(list,'p','표시할 기록이 없습니다');return;}for(const e of visible){const row=add(list,'article');row.setAttribute('data-student-event-id',e.id);add(row,'p','사건 ID: '+txt(e.id));add(row,'p','시각: '+txt(e.at));add(row,'p','종류: '+label(kinds,e.kind));add(row,'p','업무 앱: '+appLabel(e.appId));add(row,'p','요약: '+txt(e.summary));const b=add(row,'button',e.id+' 상세');b.type='button';b.setAttribute('aria-label',e.id+' 상세');b.addEventListener('click',()=>show(e));}}for(const f of [k,a,ac])f.addEventListener('change',draw);draw();return root;},
    renderStatus(input){const {devices,sessions,notifications,diagnostics,mode}=input??{};const root=document.createElement('section');const txt=v=>typeof v==='string'&&v.trim()?v:'확인 불가';function add(p,t,v){const n=document.createElement(t);n.textContent=v??'';p.appendChild(n);return n;}const modes={connected:'연결됨',demo:'예제 자료 (실제 연결 아님)',disconnected:'연결 없음',unknown:'확인 불가'};add(root,'h4','기기·세션·알림·진단 상태');add(root,'p','연결 모드: '+(modes[mode]??'확인 불가'));const retry='다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요.';const dl={compliant:'보안 기준 충족',noncompliant:'보안 기준 미충족',unknown:'확인 불가'};const sl={active:'활성',expired:'만료',revoked:'철회됨',unknown:'확인 불가'};const label=(m,v)=>(Object.hasOwn(m,v)?m[v]:'확인 불가')+'('+txt(v??'unknown')+')';function failure(p,name,r){const code=txt(r?.error?.code);add(p,'p',name+'을(를) 불러오지 못했습니다: '+txt(r?.error?.message));add(p,'p','오류 코드: '+code);if(code.includes('TIMEOUT'))add(p,'p','응답 시간 초과');if(code==='CONTRACT_MISMATCH')add(p,'p','응답 계약 불일치: 확인 불가');add(p,'p',retry);}function listing(name,r,scope,empty,draw){const box=add(root,'section');add(box,'h4',name);add(box,'p',scope);if(r?.status==='loading')add(box,'p','불러오는 중');else if(r?.status==='error')failure(box,name,r);else if(r?.status==='ok'&&Array.isArray(r.data)){if(!r.data.length)add(box,'p',empty);else for(const item of r.data)draw(box,item);}else{add(box,'p','확인 불가');add(box,'p',retry);}}listing('기기',devices,'본인 등록 기기 최대 100개','등록된 기기가 없습니다',(p,x)=>add(p,'p','기기: '+txt(x.label)+' / 상태: '+label(dl,x.status)));listing('세션',sessions,'현재 검증된 연결 한 개만 조회합니다. 과거 세션 전체 목록이 아닙니다.','현재 연결이 없습니다',(p,x)=>add(p,'p','세션 ID: '+txt(x.id)+' / 상태: '+label(sl,x.status)));const alerts=add(root,'section');add(alerts,'h4','알림');if(Array.isArray(notifications)){if(!notifications.length)add(alerts,'p','주의할 알림이 없습니다');for(const n of notifications){const row=add(alerts,'article');add(row,'p','자료(resource): '+txt(n.resource));add(row,'p','코드(code): '+txt(n.code));add(row,'p','메시지(message): '+txt(n.message));}}else add(alerts,'p','알림 확인 불가');const diag=add(root,'section');add(diag,'h4','진단 도움정보');let safe=null;if(diagnostics?.status==='loading')add(diag,'p','도움정보 불러오는 중');else if(diagnostics?.status==='error')failure(diag,'진단 정보',diagnostics);else if(diagnostics?.status==='ok'){const d=diagnostics.data;const clean=v=>typeof v==='string'&&v.trim()?v:typeof v==='number'&&Number.isFinite(v)?String(v):'확인 불가';if(d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).length){safe={requestId:clean(d.requestId),component:clean(d.component),version:clean(d.version),checkedAt:clean(d.checkedAt),engine:{mode:clean(d.engine?.mode),code:clean(d.engine?.code)}};for(const [k,v] of Object.entries(safe)){if(k!=='engine')add(diag,'p',k+': '+v);}add(diag,'p','engine.mode: '+safe.engine.mode);add(diag,'p','engine.code: '+safe.engine.code);}else add(diag,'p','표시할 진단 정보가 없습니다');}else add(diag,'p','진단 정보를 아직 조회하지 않았습니다. 제공 화면의 도움정보 조회를 직접 누르세요.');add(diag,'p','도움 요청에 사용할 지정된 진단 정보만 복사합니다.');const b=add(diag,'button','도움정보 복사');b.type='button';b.setAttribute('aria-label','도움정보 복사');b.disabled=!safe;const result=add(diag,'p','');result.setAttribute('role','status');b.addEventListener('click',async()=>{if(!safe)return;try{await navigator.clipboard.writeText(JSON.stringify(safe,null,2));result.textContent='도움정보를 복사했습니다.';}catch{result.textContent='복사하지 못했습니다. 표시된 도움정보를 직접 선택해 복사하세요.';}});return root;},
    renderVulnerabilities(input){const {status,mode,data,error}=input??{};const root=document.createElement('section');function add(parent,t,v){const n=document.createElement(t);n.textContent=v;parent.appendChild(n);return n;}function field(parent,k,v){if(typeof v==='string'&&v.trim()||typeof v==='number'&&Number.isFinite(v))add(parent,'p',k+': '+v);}add(root,'h4','설치 패키지 및 OSV 취약점 조회');field(root,'조회 모드',mode);const retry='다시 조회하려면 제공 화면의 설치 패키지 조회 버튼을 직접 누르세요.';if(status==='idle'){add(root,'p','조회 전(idle)');add(root,'p',retry);return root;}if(status==='loading'){add(root,'p','조회 중(loading). 현재 결과를 기다리는 중입니다.');return root;}if(status==='error'){add(root,'p','조회 실패(error). 취약점 유무를 확인할 수 없습니다.');field(root,'오류 코드',error?.code);field(root,'오류 메시지',error?.message);add(root,'p',retry);return root;}if(status!=='ok'||!data){add(root,'p','조회 결과 확인 불가');return root;}const totals={complete:'모두 조회(complete)',partial:'일부 조회 실패(partial). 확인된 결과만 표시합니다.',not_checked:'아직 조회 안 함(not_checked). 승인된 공개 조회 대상이 있는지 확인이 필요합니다.',not_configured:'조회 준비 미완료(not_configured). 담당자의 조회 대상 프로젝트 설정이 필요합니다.',unverifiable:'lock 파일 확인 불가(unverifiable)'};add(root,'p',Object.hasOwn(totals,data.status)?totals[data.status]:'전체 조회 상태 확인 불가');field(root,'lockfileVersion',data.lockfileVersion);field(root,'lockfileHash',data.lockfileHash);field(root,'전체 확인 시각(checkedAt)',data.checkedAt);add(root,'p','package-lock.json과 설치된 node_modules 메타데이터를 대조한 서버 결과입니다.');const packages=Array.isArray(data.packages)?data.packages:[];if(!packages.length)add(root,'p','표시할 패키지 조회 결과가 없습니다. 취약점 없음이라는 뜻이 아닙니다.');for(const pkg of packages){const row=document.createElement('article');root.appendChild(row);if(typeof pkg.name==='string')row.setAttribute('data-student-package-name',pkg.name);field(row,'패키지 이름(name)',pkg.name);const exact=typeof pkg.version==='string'&&/^[0-9]+[.][0-9]+[.][0-9]+(?:-[0-9A-Za-z.-]+)?(?:[+][0-9A-Za-z.-]+)?$/.test(pkg.version);if(exact){row.setAttribute('data-student-package-version',pkg.version);field(row,'정확한 설치 버전(version)',pkg.version);}else add(row,'p','정확한 설치 버전 확인 불가. 버전 범위를 설치 버전으로 표시하지 않습니다.');const vulns=Array.isArray(pkg.vulnerabilities)?pkg.vulnerabilities:[];const labels={known_vulnerabilities:'알려진 항목 있음(known_vulnerabilities)',none_found:'조회 범위에서 알려진 항목 없음(none_found)',unverifiable:vulns.length?'일부 확인·전체 조회 확인 불가(unverifiable)':'조회 확인 불가(unverifiable)'};add(row,'p',Object.hasOwn(labels,pkg.status)?labels[pkg.status]:'패키지 조회 상태 확인 불가');field(row,'조회 출처(source)',pkg.source);field(row,'확인 시각(checkedAt)',pkg.checkedAt);for(const vuln of vulns){field(row,'취약점 ID',vuln.id);field(row,'수정 시각(modified)',vuln.modified);}}add(root,'p','OSV는 알려진 취약점 데이터베이스입니다. 조회 결과가 없더라도 패키지나 앱 전체의 안전을 보장하지 않습니다.');add(root,'p',retry);return root;},
    renderAiConnection(input){const {status,mode,data,error,checkedAt}=input??{};const root=document.createElement('section');const txt=v=>typeof v==='string'&&v.trim()?v:'확인 불가';function add(t,v){const n=document.createElement(t);n.textContent=v;root.appendChild(n);}add('h4','알레프게이트 AI 연결 상태');add('p','연결 모드: '+txt(mode));const retry='다시 점검하려면 현재 API 연결 점검 버튼을 직접 누르세요. 자동 재요청하지 않습니다.';if(status==='idle')add('p','AI 연결 점검 전');else if(status==='loading')add('p','AI 연결 점검 중');else if(status==='ok'&&data?.transportChecked===true&&['test','verified'].includes(data.audienceAuthorization)){add('p',data.audienceAuthorization==='test'?'시험 연결 점검(test) - 실제 앱 권한 승인 아님':'앱 권한 확인 후 점검(verified)');add('p','응답 모델 수(modelCount): '+(Number.isInteger(data.modelCount)?data.modelCount:'확인 불가'));add('p','점검 시각(checkedAt): '+txt(checkedAt));add('p','연결 점검 결과이며 사건 설명은 아직 실행하지 않았습니다.');if(data.audienceAuthorization==='test')add('p','실제 이용 권한은 담당자에게 확인하세요.');}else if(status==='error'){const c=txt(error?.code);add('p','AI 연결 점검 실패');add('p','오류 코드: '+c);add('p',txt(error?.message));let guide;if(c==='NATIVE_HOST_DISABLED')guide='공식 실행 도구(start-alekov.ps1)와 시작 틀 0.2.21을 확인하세요.';else if(c.includes('PROVISIONING')||c.includes('UNVERIFIED'))guide='권한 준비 중 또는 확인 불가입니다. 담당자에게 계정 연결과 앱 권한을 확인하세요.';else if(c.includes('AUTH')||c.includes('ACCESS_BLOCKED'))guide='인증 실패 또는 접근 제한입니다. 계정 연결과 앱 권한을 담당자에게 확인하세요.';else if(c.includes('SESSION_CLOSED'))guide='현재 AI 이용 시간이 아닙니다. 이용 시간을 확인하세요.';else if(c.includes('BUDGET')||c.includes('LIMIT_REACHED'))guide='사용량 또는 이용 한도에 도달했습니다. 담당자에게 확인하세요.';else if(c.includes('CANCEL'))guide='요청 취소됨. 이전 결과는 현재 결과가 아닙니다.';else if(c.includes('MODEL'))guide='사용 가능한 모델을 확인할 수 없습니다. 담당자에게 모델 허용 설정을 확인하세요.';else if(c.includes('TIMEOUT'))guide='응답 시간 초과입니다. 잠시 뒤 직접 다시 점검하세요.';else if(c.includes('RATE_LIMIT')||c.includes('NETWORK'))guide='요청 제한 또는 네트워크 오류입니다. 잠시 뒤 직접 다시 점검하세요.';else guide='연결 확인 불가입니다. 담당자에게 확인하세요.';add('p',guide);}else add('p','AI 연결 결과 확인 불가');add('p',retry);return root;},
    renderExplanation(input){const {event,explanation,checkedAt}=input??{};const root=document.createElement('section');const txt=v=>typeof v==='string'&&v.trim()?v:'확인 불가';function add(t,v){const n=document.createElement(t);n.textContent=v;root.appendChild(n);}function fail(reason,code){add('p','AI 설명 실패: '+reason);if(code)add('p','오류 코드: '+code);add('p','기록은 그대로입니다. AI 설명 실패는 기존 보안 기록을 변경하지 않습니다.');return root;}add('h4','AI 설명(참고용)');if(explanation?.status==='error'){const code=txt(explanation.error?.code);if(code==='ON_AI_INVALID_INPUT')add('p','사건 근거 또는 규칙이 부족하거나 확인할 수 없습니다.');if(code==='ON_AI_INVALID_OUTPUT')add('p','근거 불일치 또는 응답 형식 확인 불가. 실행되었다고 주장하는 설명은 사용할 수 없습니다.');return fail(txt(explanation.error?.message),code);}if(!event){add('p','보안 기록에서 기록을 먼저 고르세요.');return root;}if(explanation?.status==='loading'){add('p','사건 ID: '+txt(event.id));add('p','설명 요청 중');return root;}if(explanation?.status==='idle'){add('p','사건 설명은 아직 실행하지 않았습니다.');return root;}if(explanation?.status!=='ok')return fail('설명 확인 불가');const d=explanation.data;if(!d||typeof d.summary!=='string'||!d.summary.trim()||!event.id)return fail('설명 자료 부족');if(d.executed!==false||d.requiresHumanConfirmation!==true)return fail('이미 실행했다고 주장하거나 사람 확인을 보장하지 않는 설명은 사용할 수 없습니다.');if(!Array.isArray(event.evidence)||!event.evidence.length||!Array.isArray(event.rules)||!event.rules.length||!Array.isArray(d.evidenceIds)||!d.evidenceIds.length)return fail('근거 또는 규칙 부족');const evidence=new Map(event.evidence.map(e=>[e.id,e.text]));const refs=ids=>Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(id=>evidence.has(id));if(!refs(d.evidenceIds)||d.evidenceIds.length!==evidence.size)return fail('근거가 현재 사건과 맞지 않습니다. 근거 ID 불일치 또는 누락');if(!Array.isArray(d.proposals)||!Array.isArray(event.supportedActions)||!d.proposals.every(p=>event.supportedActions.includes(p.action)&&refs(p.evidenceIds)&&typeof p.reason==='string'&&p.reason.trim()))return fail('제안의 근거 또는 지원 조치 불일치');root.setAttribute('data-student-explanation-event',event.id);add('p','사건 ID: '+txt(event.id));add('p','AI 요약: '+txt(d.summary));add('p','확인 시각: '+txt(checkedAt));add('h5','인용 근거(evidence)');for(const id of d.evidenceIds)add('p',id+' — '+txt(evidence.get(id)));add('h5','규칙(rules)');for(const rule of event.rules)add('p',txt(rule.id)+' — '+txt(rule.text));add('h5','현재 상태');const maps={access:{allowed:'접속 허용',denied:'접속 거부'},session:{active:'활성',expired:'만료',revoked:'철회됨'},device:{compliant:'보안 기준 충족',noncompliant:'보안 기준 미충족'}};const names={access:'접속',session:'세션',device:'기기'};const unknown=[];for(const k of Object.keys(names)){const raw=event.state?.[k]??'unknown';const known=Object.hasOwn(maps[k],raw);const line=names[k]+': '+(known?maps[k][raw]:'확인 불가')+'('+raw+')';add('p',line);if(!known)unknown.push(line);}add('h5','확인 불가 상태 목록');if(!unknown.length)add('p','없음');else for(const line of unknown)add('p',line);add('h5','AI 제안(proposals)');if(!d.proposals.length)add('p',event.supportedActions.length?'AI가 제안한 조치가 없습니다.':'연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).');else for(const p of d.proposals){add('p','제안 조치: '+txt(p.action));add('p','이유: '+txt(p.reason));add('p','근거 ID: '+p.evidenceIds.join(', '));add('p','사람 확인이 필요하며 실행되지 않았습니다.');}add('p','AI 설명은 참고 정보입니다. 보안 조치는 실행되지 않았습니다(executed:false).');return root;},
    renderAction(input){const {status,event,actionId,target,receipt,observation,message,confirmationExpiresAt,error}=input??{};const root=document.createElement('section');function add(t,v){const n=document.createElement(t);n.textContent=v;root.appendChild(n);}function field(k,v){if(typeof v==='string'&&v.trim()||typeof v==='number'&&Number.isFinite(v))add('p',k+': '+v);}add('h4','보안 조치 처리 상태');add('p','AI 제안은 참고 정보이며 사람 확인 없이 실행되지 않습니다.');const unknown='결과 불명(unknown). 성공이나 효과 없음으로 판단하지 마세요. 연동 시스템 결과만 재조회하세요.';const mismatch=receipt&&((receipt.eventId!=null&&receipt.eventId!==event?.id)||(receipt.actionId!=null&&receipt.actionId!==actionId));if(mismatch){add('p',unknown);add('p','현재 사건 또는 조치와 접수 정보가 일치하지 않습니다.');return root;}const labels={idle:'아직 미실행(idle)',loading:'조치 준비 또는 결과 조회 중(loading)',prepared:'준비됨·미실행(prepared). 사람 확인이 필요합니다.',executing:'서버에 전달 중(executing). 결과는 아직 확인되지 않았습니다.',pending:'서버 접수·처리 중(pending). 접수 응답(ACK)은 효과 확인이 아닙니다. 결과는 아직 확인되지 않았습니다.',denied:'연동 시스템 거절(denied)',failed:'연동 시스템 처리 실패(failed)',unknown,expired:'확인 기한 지남(expired). 다시 준비하세요.',error:'요청 처리 안 됨(error)'};const confirmed=status==='succeeded'&&observation?.effectApplied===true;add('p',status==='succeeded'?(confirmed?'효과 확인(succeeded)':unknown):(Object.hasOwn(labels,status)?labels[status]:unknown));if(status==='idle'){add('p','현재 지원 조치가 없는 기록에서는 조치 준비 버튼이 표시되지 않는 것이 정상입니다.');add('p','조치 화면 취소는 이미 전달된 조치의 효과를 되돌리지 않습니다.');return root;}if(event?.id){root.setAttribute('data-student-action-event',event.id);field('사건 ID',event.id);}if(Array.isArray(event?.evidence))for(const e of event.evidence)field('근거 ID',e.id);field('조치 ID(actionId)',actionId);field('실제 대상 ID(target.id)',target?.id);field('대상 세대(generation)',target?.generation);if(receipt?.requestId){root.setAttribute('data-student-action-request',receipt.requestId);field('requestId',receipt.requestId);}field('receiptId',receipt?.receiptId);field('version',receipt?.version);if(status==='prepared')field('사람 확인 기한(confirmationExpiresAt)',confirmationExpiresAt);if(confirmed){field('관측 시각(observedAt)',observation.observedAt);add('p','effectApplied: true');}if(receipt?.replayed===true)add('p','기존 접수 결과 재사용(replayed). 새로운 집행으로 판단하지 않습니다.');if(['denied','failed','error','unknown','expired'].includes(status)){field('안내',message);field('오류 코드',error?.code);field('오류 메시지',error?.message);}add('p','사람 확인과 결과 재조회는 제공 화면의 버튼을 직접 사용하세요. 중복 집행하거나 자동 재요청하지 않습니다.');add('p','조치 화면 취소는 이미 전달된 효과를 되돌리는 기능이 아닙니다.');return root;},
  };
}


function createPcTrendPanel(api) {
  const securityPanel = createLocalSecurityPanel();
  const make = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const root = make('section');
  const button = make('button', '다시 조회', 'btn');
  button.type = 'button';
  const status = make('p', '아직 측정하지 않았습니다.');
  status.setAttribute('role', 'status');
  const cards = make('div', undefined, 'grid-2');
  const graph = make('div');
  const history = make('div');
  const records = [];
  const keys = ['cpu','memory','disk','firewall'];
  const titles = ['CPU 사용률','메모리 사용률','디스크 여유','Windows 방화벽'];
  const names = ['Domain','Private','Public'];
  const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  const pct = n => n.toFixed(1) + '%';
  const gib = n => (n / 1024 ** 3).toFixed(1) + ' GiB';
  const time = n => new Date(n).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false}) + ' KST';
  const reasons = {
    permission_denied:'읽기 권한 부족',
    unsupported:'지원하지 않는 운영체제',
    timeout:'조회 시간 초과',
    query_failed:'조회 실패',
    invalid_response:'응답 형식 오류'
  };
  function metric(k,m) {
    const bad = {v:null,text:'확인 불가',note:reasons[m?.reason] || '조회값 또는 단위 확인 불가'};
    if (m?.state !== 'ok') return bad;
    if (k === 'cpu' && valid(m.usagePercent) && m.usagePercent <= 100)
      return {v:m.usagePercent,text:pct(m.usagePercent),note:'CPU 사용률'};
    if (k === 'memory' && valid(m.usedBytes) && valid(m.totalBytes) && m.totalBytes > 0 && m.usedBytes <= m.totalBytes) {
      const v = 100*m.usedBytes/m.totalBytes;
      return {v,text:pct(v),note:gib(m.usedBytes)+' / '+gib(m.totalBytes)+(v>=85?' · 사용량 높음':'')};
    }
    if (k === 'disk' && valid(m.freeBytes) && valid(m.totalBytes) && m.totalBytes > 0 && m.freeBytes <= m.totalBytes) {
      const v = 100*m.freeBytes/m.totalBytes;
      return {v,text:pct(v),note:gib(m.freeBytes)+' 여유'+(v<10?' · 공간 부족':'')};
    }
    if (k === 'firewall' && Array.isArray(m.profiles) && m.profiles.length === 3 && names.every(n=>m.profiles.filter(p=>p?.name===n && typeof p.enabled==='boolean').length===1)) {
      const v = m.profiles.filter(p=>p.enabled).length;
      return {v,text:v+' / 3개 켜짐',note:m.profiles.map(p=>p.name+' '+(p.enabled?'켜짐':'꺼짐')).join(' · ')+(v<3?' · 담당자 확인':'')};
    }
    return bad;
  }
  function show(record, message) {
    cards.replaceChildren();
    keys.forEach((k,i)=>{
      const m = record?.metrics[k] || {v:null,text:'확인 불가',note:message};
      const a = make('article',undefined,'card');
      a.dataset.state = m.v===null?'unavailable':'measured';
      a.append(make('h4',titles[i]),make('h2',m.text,'pc-value'),make('p',m.note,'muted'));
      if (record) a.append(make('p','측정: '+time(record.at),'muted'));
      const prev = records.at(-2)?.metrics[k];
      if (record && m.v!==null && prev?.v!=null) {
        const delta=Number((m.v-prev.v).toFixed(1));
        a.append(make('p','직전 대비 '+(delta>0?'+':'')+delta.toFixed(1)+(k==='firewall'?'개':'%p')));
      }
      cards.append(a);
    });
  }
  function draw() {
    graph.replaceChildren(make('h4','CPU · 메모리 실측 추이 (%)'));
    if (records.length<2) graph.append(make('p','두 번 이상 측정하면 그래프가 표시됩니다.'));
    else {
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 600 210');
      svg.setAttribute('width','100%');
      svg.setAttribute('role','img');
      svg.setAttribute('aria-label','CPU 및 메모리 실측 추이. 상세 값은 측정 기록에 표시.');
      const el=(tag,attrs,text)=>{
        const e=document.createElementNS(ns,tag);
        Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));
        if(text!==undefined)e.textContent=text;
        svg.append(e);
      };
      el('rect',{x:0,y:0,width:600,height:210,rx:12,fill:'#101e30'}); const start=records[0].at,end=records.at(-1).at;
      el('text',{x:48,y:198,fill:'#cbd5e1','font-size':9},time(start)); el('text',{x:578,y:198,fill:'#cbd5e1','font-size':9,'text-anchor':'end'},time(end)); const x=r=>48+530*(r.at-start)/Math.max(1,end-start);
      const y=v=>175-v*1.5;
      for(const v of [0,25,50,75,100]){
        el('line',{x1:48,x2:578,y1:y(v),y2:y(v),stroke:'#94a3b8','stroke-opacity':0.3});
        el('text',{x:40,y:y(v)+4,'text-anchor':'end',fill:'#cbd5e1','font-size':11},v+'%');
      }
      for(const [k,color] of [['cpu','#38bdf8'],['memory','#fbbf24']]){
        let prev=null;
        for(const r of records){
          const v=r.metrics[k].v;
          if(v===null){prev=null;continue;}
          if(prev)el('line',{x1:x(prev),y1:y(prev.metrics[k].v),x2:x(r),y2:y(v),stroke:color,'stroke-width':2});
          el('circle',{cx:x(r),cy:y(v),r:3,fill:color});
          prev=r;
        }
      }
      graph.append(svg,make('p','파란색: CPU · 주황색: 메모리 · 실제 측정값만 표시'));
    }
    history.replaceChildren(make('h4','최근 측정 기록 '+records.length+'/60개'));
    for(const r of [...records].reverse()){
      history.append(make('p',time(r.at)+' | '+keys.map((k,i)=>titles[i]+' '+r.metrics[k].text).join(' · ')));
    }
  }
  button.addEventListener('click',async()=>{
    if(button.disabled)return;
    button.disabled=true; button.textContent='조회 중...'; button.setAttribute('aria-busy','true'); status.className='state state-loading';
    status.textContent='실측 조회 중';
    show(null,'조회 중');
    try{
      const result=await api.get('/api/pc/status');
      if(result?.ok!==true)throw Error(result?.error?.code || '조회 실패');
      const d=result.data;
      const at=Date.parse(d?.measuredAt);
      if(d?.schema!=='aleph.on.pc-status.v1'||d.source!=='local-pc'||!Number.isFinite(at)||Math.abs(Date.now()-at)>60000)throw Error('측정 출처 또는 시각 확인 불가');
      if(records.length&&at<=records.at(-1).at)throw Error('새 측정값 확인 불가');
      const record={at,metrics:Object.fromEntries(keys.map(k=>[k,metric(k,d.metrics?.[k])]))};
      records.push(record);
      securityPanel.update(d,result.meta?.mode);
      if(records.length>60)records.shift();
      status.textContent='실측 '+time(at)+' · '+(keys.some(k=>record.metrics[k].v===null)?'부분 조회':'4개 항목 조회 성공')+' · 보안 안전 판정 아님';
      status.className='state state-empty'; show(record);
      draw();
    }catch(e){
      status.className='state state-error'; status.textContent='이번 조회 확인 불가: '+e.message+' / 다시 조회하세요.';
      securityPanel.fail(e.message+' / 다시 조회하거나 담당자에게 문의하세요.');
      show(null,e.message+' / 다시 조회하세요. 계속 실패하면 담당자에게 문의하세요.');
    }finally{button.disabled=false; button.textContent='다시 조회'; button.setAttribute('aria-busy','false');}
  });
  root.append(make('h3','PC 상태 변화 추이 · 학생 구현'),make('p','기존 제공 API를 활용한 수동 실측 비교입니다.'),button,status,cards,graph,history,make('p','기록은 현재 브라우저 탭에만 저장되며 새로고침하면 초기화됩니다.'));
  root.append(securityPanel.root);
  show(null,'아직 측정하지 않음');
  draw();
  return root;
}

export function createStudentView(options = {}) {
  const base = createStage22StudentView();
  if(typeof options.api?.get !== 'function') return base;
  let panel;
  const original = base.renderStatus.bind(base);
  return {
    ...base,
    renderStatus(input) {
      const output = original(input);
      panel ??= createPcTrendPanel(options.api);
      output.prepend(panel);
      return output;
    }
  };
}
function createLocalSecurityPanel() {
  const make = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const root = make('section');
  const status = make('p','아직 조회하지 않았습니다.');
  status.setAttribute('role','status');
  const connection = make('p','SDP 연결 상태: 확인 불가');
  const cards = make('div',undefined,'grid-2');
  const filter = make('select');
  filter.setAttribute('aria-label','보안 상태 기록 필터');
  const history = make('div');
  const records = [];
  let previous = null;
  const names = ['Domain','Private','Public'];
  const time = t => new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false})+' KST';
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const reasons = {
    permission_denied:'읽기 권한 부족',
    unsupported:'지원하지 않는 운영체제',
    timeout:'조회 시간 초과',
    query_failed:'조회 실패',
    invalid_response:'응답 형식 오류'
  };
  const reason = m => reasons[m?.reason] || '응답 또는 조회값 확인 불가';
  for(const name of ['전체','조회','주의','확인 불가']){
    const option=make('option',name);
    option.value=name;
    filter.append(option);
  }
  function addCard(title,value,note,at){
    const a=make('article',undefined,'card');
    a.append(make('h4',title),make('h2',value,'pc-value'),make('p',note,'muted'));
    if(at)a.append(make('p','측정: '+time(at),'muted'));
    cards.append(a);
  }
  function log(at,kind,text){
    records.unshift({at,kind,text});
    if(records.length>60)records.pop();
  }
  function drawHistory(){
    history.replaceChildren();
    const rows=records.filter(r=>filter.value==='전체'||r.kind===filter.value);
    if(!rows.length)history.append(make('p','해당 기록이 없습니다.'));
    for(const r of rows){
      const entry=make('article',undefined,'event'); entry.append(make('p',time(r.at),'muted'),make('strong',r.kind),make('p',r.text)); history.append(entry);
    }
  }
  function update(data,mode){
    const at=Date.parse(data.measuredAt);
    const m=data.metrics || {};
    cards.replaceChildren();
    let available=0;
    const current={};
    const n=m.network;
    if(n?.state==='ok'&&count(n.interfaceCount)&&count(n.ipv4Count)){
      available++;
      current.network=n.interfaceCount;
      current.ipv4=n.ipv4Count;
      const change=previous?.network!=null?' / 직전 대비 '+(n.interfaceCount-previous.network)+'개':'';
      addCard('NETWORK / 네트워크',n.interfaceCount+'개','IPv4 구성 '+n.ipv4Count+'개'+change,at);
      log(at,'조회','네트워크 인터페이스 '+n.interfaceCount+'개, IPv4 '+n.ipv4Count+'개'+change);
    }else{
      addCard('NETWORK / 네트워크','확인 불가',reason(n),at);
      log(at,'확인 불가','네트워크: '+reason(n));
    }
    const f=m.firewall;
    if(f?.state==='ok'&&Array.isArray(f.profiles)&&f.profiles.length===3&&names.every(n=>f.profiles.filter(p=>p?.name===n&&typeof p.enabled==='boolean').length===1)){
      available++;
      const active=f.profiles.filter(p=>p.enabled).length;
      current.firewall=active;
      current.profiles=Object.fromEntries(f.profiles.map(p=>[p.name,p.enabled]));
      const detail=names.map(n=>n+' '+(current.profiles[n]?'켜짐':'꺼짐')).join(' / ');
      const changes=previous?.profiles?names.filter(n=>previous.profiles[n]!==current.profiles[n]):[];
      addCard('FIREWALL / 방화벽',active+'/3개 활성',detail+(active<3?' / 담당자 확인 필요':'')+(changes.length?' / 변경: '+changes.join(', '):''),at);
      log(at,active<3?'주의':'조회','방화벽 '+detail+(changes.length?' / 변경: '+changes.join(', '):''));
    }else{
      addCard('FIREWALL / 방화벽','확인 불가',reason(f),at);
      log(at,'확인 불가','방화벽: '+reason(f));
    }
    const w=m.events;
    if(w?.state==='ok'&&count(w.warningCount)&&count(w.errorCount)&&w.warningCount+w.errorCount<=5000&&w.sampleLimit===5000&&typeof w.truncated==='boolean'){
      available++;
      current.warning=w.warningCount;
      current.error=w.errorCount;
      current.partial=w.truncated;
      const note='최근 24시간 System / Application'+(w.truncated?' / 일부 집계':'');
      const comparable=previous?.warning!=null&&!previous.partial&&!w.truncated;
      addCard('SYSTEM LOG / 경고',w.warningCount+'건',note+(comparable?' / 직전 집계 대비 '+(w.warningCount-previous.warning)+'건':''),at);
      addCard('ERROR LOG / 오류',w.errorCount+'건',note+(comparable?' / 직전 집계 대비 '+(w.errorCount-previous.error)+'건':''),at);
      log(at,w.truncated?'주의':'조회','Windows 경고 '+w.warningCount+'건 / 오류 '+w.errorCount+'건'+(w.truncated?' / 일부 집계':''));
    }else{
      addCard('SYSTEM LOG / 경고','확인 불가',reason(w),at);
      addCard('ERROR LOG / 오류','확인 불가',reason(w),at);
      log(at,'확인 불가','Windows 기록: '+reason(w));
    }
    status.textContent='PC 실측 '+available+'/3개 항목 조회'+(available===3?' 성공':available===0?' 확인 불가':' / 부분 결과')+' | '+time(at);
    connection.textContent=mode==='disconnected'?'SDP 미연결':mode==='demo'?'SDP 예제 모드 (실제 연결 아님)':mode==='connected'?'SDP 연결 모드 (실제 통신 별도 확인 필요)':'SDP 연결 상태: 확인 불가';
    log(at,mode==='disconnected'?'주의':'조회',connection.textContent);
    previous=current;
    drawHistory();
  }
  function fail(message){
    cards.replaceChildren();
    for(const title of ['NETWORK / 네트워크','FIREWALL / 방화벽','SYSTEM LOG / 경고','ERROR LOG / 오류']){
      addCard(title,'확인 불가',message);
    }
    status.textContent='PC 조회 확인 불가: '+message;
    connection.textContent='SDP 연결 상태: 이번 조회에서 확인 불가';
    previous=null;
    log(Date.now(),'확인 불가','조회 시도 실패: '+message);
    drawHistory();
  }
  filter.addEventListener('change',drawHistory);
  root.append(make('h3','SECURITY OVERVIEW / 통합 보안 현황'),make('p','학생 구현 / 기존 제공 API 활용'),status,connection,cards,make('p','Windows 경고 및 오류 건수는 침해 사고나 공격 탐지 결과가 아닙니다. 최근 24시간 이동 구간의 집계 차이는 새 사건 수와 다릅니다.'),make('p','보안 설정 읽기 전용 / 관리자 권한 상승 없음'),make('h4','SECURITY TIMELINE / 보안 상태 기록'),filter,history,make('p','측정 기록은 현재 브라우저 탭에만 유지됩니다.'));
  drawHistory();
  return {root,update,fail};
}

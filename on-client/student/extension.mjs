// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity(input) { const root=document.createElement('div'); const {me,devices,sessions}=input??{}; const dl={compliant:'보안 기준 충족',noncompliant:'보안 기준 미충족',unknown:'확인 불가'}; const sl={active:'활성',expired:'만료',revoked:'철회됨',unknown:'확인 불가'}; const text=v=>typeof v==='string'&&v.trim()?v:'확인 불가'; function add(p,t,v){const e=document.createElement(t);e.textContent=v;p.appendChild(e);return e;} function section(title,r,draw){const a=document.createElement('section');root.appendChild(a);add(a,'h4',title);const modes={connected:'연결됨',demo:'예제 자료 (실제 연결 아님)',disconnected:'연결 없음',unknown:'확인 불가'};add(a,'p','연결 모드: '+(modes[r?.mode]??'확인 불가')+' ('+text(r?.mode)+')');if(r?.status==='loading'){add(a,'p','불러오는 중');}else if(r?.status==='error'){add(a,'p','연결 실패: '+text(r?.error?.message));}else if(r?.status==='ok'){draw(a,r.data);}else{add(a,'p','확인 불가');}} section('현재 로그인 사용자·기기·세션',me,(a,d)=>{add(a,'p','사용자 이름: '+text(d?.user?.label));add(a,'p','사용자 ID: '+text(d?.user?.id));add(a,'p','현재 기기: '+text(d?.device?.label));add(a,'p','기기 ID: '+text(d?.device?.id));add(a,'p','기기 상태: '+((dl[d?.device?.status]??'확인 불가')+' ('+text(d?.device?.status)+')'));add(a,'p','세션 ID: '+text(d?.session?.id));add(a,'p','세션 상태: '+((sl[d?.session?.status]??'확인 불가')+' ('+text(d?.session?.status)+')'));});section('내 기기 목록',devices,(a,d)=>{if(!Array.isArray(d)){add(a,'p','확인 불가 (응답 형식 불일치)');return;}if(!d.length)add(a,'p','조회된 기기 없음');for(const x of d)add(a,'p',text(x?.label)+' / ID: '+text(x?.id)+' / '+((dl[x?.status]??'확인 불가')+' ('+text(x?.status)+')'));});section('내 세션 목록',sessions,(a,d)=>{if(!Array.isArray(d)){add(a,'p','확인 불가 (응답 형식 불일치)');return;}if(!d.length)add(a,'p','조회된 세션 없음');for(const x of d)add(a,'p','세션 ID: '+text(x?.id)+' / '+((sl[x?.status]??'확인 불가')+' ('+text(x?.status)+')'));});return root;},
    renderDecision() { return '학생 구현 대기: 서버의 판정과 이유를 연결하세요.'; },
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}

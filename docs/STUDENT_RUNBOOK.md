# 케셰브(KESHEV) 학생용 실행 설명서

## 1. 프로젝트 목적과 기능
케셰브는 사용자 본인의 로그인 상태, 등록 기기, 세션, 업무 앱 접근 판정, 보안 이벤트 및 AI 설명을 확인하는 로컬 보안 Agent이다. 기존 접근 제어 및 XDR 시스템의 결과를 읽고 표시하며 학생 화면이 직접 보안 조치를 집행하지 않는다.
- 저장소: https://github.com/ohrai2da-rgb/choi-bujang-secret-vault
- 작성 기준: 20단계 커밋 99b6ec9a343a51c842e5989c128648f6fd310c56
- 시작 틀: 0.2.21

## 2. 지원 환경 및 버전
| 항목 | 버전 및 범위 |
|---|---|
| 운영체제 | Windows 10 실습 PC |
| PowerShell | 5.1 |
| Node.js | 실제 작업 환경 v24.19.0, 실행 도구 지원 22~24 |
| npm | 실제 작업 환경 11.17.0 |
| Git | 설치 및 커밋·push 동작 확인, 세부 버전 미기록 |
| 브라우저 | PC 브라우저에서 최신 학생 구현 화면 확인 완료 |
| 외부 npm 의존성 | on-client/package.json 기준 없음 |
Windows 이외 운영체제의 실행과 설치형 배포 환경은 이번 학생 작업에서 검증하지 않았다.

## 3. 실제 폴더 구조
```text
choi-bujang-secret-vault/
  README.md                  기존 프로젝트 설명
  package.json               기존 1~12단계 프로젝트 설정
  package-lock.json          기존 프로젝트 의존성 잠금 파일
  docs/STUDENT_RUNBOOK.md    학생 실행 설명서
  on-client/
    README.md                제공 시작 틀 설명
    package.json             앱 버전 및 실행 명령
    tools/start-alekov.ps1   제공 실행 도구
    public/app.js            제공 화면 및 요청 상태 관리
    src/server.mjs           제공 로컬 HTTP 서버
    src/engine.mjs           엔진 연결 경계
    src/engine/sdp-host.mjs  SDP 연결
    src/ai/service.mjs       AI 연결 및 설명 서비스
    src/actions/service.mjs  조치 처리 서비스
    src/vulnerabilities/project-scan.mjs  패키지 조회
    student/extension.mjs   학생 작성 화면 함수
    docs/                   제공 실행·연결·과제 설명
```

## 4. 설치 및 실행 순서
기존 작업자는 같은 Git 프로젝트를 유지한다. 신규 작업자는 자신의 접근 권한이 있는 저장소를 별도 작업 폴더에 복제한다. 기존 작업 폴더를 삭제하거나 덮어쓰지 않는다.
```powershell
git clone https://github.com/ohrai2da-rgb/choi-bujang-secret-vault.git
cd choi-bujang-secret-vault
node --version
npm --version
git --version
git status
cd on-client
npm run check
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```
기존 프로젝트가 있다면 clone을 반복하지 말고 기존 프로젝트에서 cd on-client부터 진행한다. on-client는 외부 npm 의존성이 없어 별도의 npm install이 필요하지 않다. 최상위 기존 프로젝트를 별도로 재현할 경우에만 해당 폴더에서 package-lock.json 기준 npm ci를 사용한다. 의존성 변경은 이번 단계의 작업 범위가 아니다.
브라우저 주소는 http://127.0.0.1:5189/ 이다. 주소창에 직접 입력한다.
정상 시작 신호: 케셰브가 켜졌습니다. 브라우저에서 http://127.0.0.1:5189/ 을 여세요. 보호 현황 화면이 표시되어야 한다. 서버 응답은 AI 또는 SDP 연결 성공을 의미하지 않는다.
포트 충돌 시 기존 프로그램을 종료하지 않고 아래 대체 명령을 사용한다.
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1 -Port 5190
```
대체 주소: http://127.0.0.1:5190/
종료: 실행 창에서 Ctrl+C를 누르고 해당 주소의 서버 응답이 중단됐는지 확인한다. 재실행: 같은 on-client 폴더에서 위 명령을 다시 실행한다. Background 실행 시 안내된 해당 앱의 프로세스 번호만 확인하여 작업 관리자에서 종료한다.
npm start는 서버 기본 실행용이며 native 계정 연결이 비활성화될 수 있다. npm run demo는 예제 전용이며 실제 연결 검증이 아니다. Workbench를 계속 실행할 필요는 없다.

## 5. 시스템 구성도 및 데이터 흐름
```mermaid
flowchart TD
  B[PC 브라우저] --> P[제공 public/app.js]
  P --> S[로컬 서버 src/server.mjs]
  S --> E[engine.mjs 및 SDP host]
  E --> X[기존 접근 제어 및 XDR 시스템]
  S --> A[AI service 및 계정 연결]
  A --> G[CLCO AI 게이트웨이]
  S --> V[패키지 조회 서비스]
  V --> O[승인된 공개 패키지 OSV 조회]
  S --> R[조치 처리 서비스]
  R --> E
  S -->|검증된 응답| P
  P -->|현재 상태 snapshot| U[student/extension.mjs]
  U -->|DOM 표시| B
```
브라우저는 로컬 앱 서버를 통해 제공 API를 사용한다. SDP 연결은 접근 판정과 사용자·기기·세션·보안 기록을 공급한다. 앱 AI 연결은 별도 승인 및 권한 확인 후 서버를 통해 동작한다. 패키지 조회는 서버가 확인한 설치 버전과 허용된 공개 조회 범위를 사용한다. 실제 외부 연동은 운영자가 준비한다. 학생 함수는 전달받은 데이터만 화면에 표시하며 직접 외부 API 요청을 만들지 않는다.

## 6. 제공 코드와 학생 구현의 경계
| 단계 | 학생 함수 | 구현 내용 |
|---|---|---|
| 13 | renderIdentity | 본인·기기·세션 상태 구분 |
| 14 | renderDecision | 앱 접근 판정 및 실패 표시 |
| 15 | renderEvents | 이벤트 목록·필터·근거·규칙·상태 상세 |
| 16 | renderStatus | 보호 현황·안전한 도움정보 복사·미지원 조치 |
| 17 | renderAiConnection | 시험 연결과 권한 확인 구분, 오류 및 수동 복구 |
| 18 | renderExplanation | 사건과 근거 연결, unknown, 참고용 AI 제안 |
| 19 | renderAction | 준비·접수·관측 효과·결과 불명 구분 |
| 20 | renderVulnerabilities | 설치 버전·OSV·부분 실패·미조회 구분 |
학생 구현은 createStudentView를 통해 제공 화면에 연결된다. 제공 서버와 public/app.js가 인증, 계약 검증, 네트워크 요청, 취소, 이전 응답 차단 및 실제 연동을 담당한다. 학생 함수는 createElement와 textContent로 화면을 만든다. 확인 티켓, 인증 자격, 조치 실행 요청을 학생 함수에서 생성하거나 저장하지 않는다.

## 7. 장애별 확인 및 복구 순서
| 상태 또는 코드 | 확인 방법 | 복구 방법 |
|---|---|---|
| Node.js 없음 또는 버전 오류 | node --version | 수업 기준 24.19.0 확인 후 새 PowerShell |
| 포트 충돌 | 실행 도구 메시지 | 기존 프로그램 보존 후 -Port 5190 |
| 앱 폴더 오류 | Get-Location 및 package.json 확인 | 실제 on-client 폴더에서 실행 |
| NATIVE_HOST_DISABLED | 공식 실행 도구 및 시작 틀 버전 확인 | 0.2.21 실행 도구로 재실행, 필요 시 담당자 확인 |
| ON_AI_PROVISIONING_PENDING | 계정 연결 및 앱 승인 상태 확인 | 담당자에게 권한 발급 확인 |
| WB_CLCO_AUTH_REQUIRED / ACCESS_BLOCKED | 인증·접근 제한 코드 확인 | 계정 연결 및 담당자 확인 |
| WB_CLCO_LIMIT_REACHED / COHORT_BUDGET_EXHAUSTED | 이용 한도 메시지 확인 | 담당자에게 확인 |
| TIMEOUT / WB_CLCO_RATE_LIMITED | 응답 지연·제한 확인 | 잠시 뒤 사용자가 직접 재점검 |
| CONTRACT_MISMATCH / UNVERIFIED | 응답 계약 또는 확인 불가 상태 확인 | 정상으로 단정하지 않고 도움정보 확인 |
| ON_AI_INVALID_INPUT / ON_AI_INVALID_OUTPUT | 사건 근거 부족 또는 설명 불일치 확인 | 기존 기록 유지, 담당자 확인 |
| unknown 조치 결과 | 서버 효과 관측 여부 확인 | 제공 화면의 연동 시스템 결과만 재조회 |
| not_configured / not_checked | 패키지 조회 설정 및 승인 범위 확인 | 담당자 확인, 임의 설정 변경 금지 |
| partial / unverifiable | 일부 결과와 실패 상태 확인 | 확인된 ID 보존, 직접 재조회 |
보호 현황의 도움정보 불러오기 또는 학생 칸의 도움정보 복사를 사용한다. 내용을 검토한 후 담당자에게 전달한다. 비밀값이나 원본 오류를 복사하지 않는다.

## 8. 계정 및 AI 연결 확인
계정 연결 확인에서 시작을 누르고 승인 화면의 동일 계정과 확인 번호를 대조한 뒤 연결 확인을 누른다. AI 연결 시작, 승인 페이지 열기, 승인, 승인했으며 연결 확인, 현재 API 연결 점검 순서로 진행한다. test는 시험 연결이고 verified는 해당 시각의 앱 권한 및 모델 응답 확인이다. 모델 목록 조회와 실제 사건 설명 호출은 별개이다.
Workbench 수업용 AI는 개발 지원, 앱 AI는 사건 설명, ALEPH 공식 판정 AI는 제출 커밋 검토를 담당한다.

## 9. 검증 결과와 미확인 범위
| 항목 | 실제 기록 |
|---|---|
| 13~20단계 학생 코드 | 구현 및 GitHub 업로드 확인 |
| 17단계 | 문법 검사, 모의 표시 검사 16/16 통과 |
| 18단계 | 문법 검사, 모의 표시 검사 11/11 통과 |
| 19단계 | 문법 검사, 모의 표시 검사 18/18 통과 |
| 20단계 | 문법 검사, 모의 표시 검사 15/15 통과 |
| 새 PowerShell에서 최신 버전 실행 | 2026-12-21 새 PowerShell 실행 및 브라우저 화면 확인 완료 |
| 실제 SDP 연결 및 계정·기기·세션 확인 | 미확인 |
| 실제 AI 권한 점검 및 사건 설명 호출 | 미확인 |
| 실제 보안 조치 집행 및 효과 관측 | UNV, 운영 연동 미완료 |
| 실제 OSV 조회 및 설치 버전 대조 | 미확인 |
| 공식 심판 판정 | 이 문서의 자체 검사와 별개 |
모의 검사는 Node.js에서 가상 DOM과 입력 자료를 사용한 화면 표시 검증이다. 실제 서버 응답이나 외부 연동 검증이 아니다. 조치 실행이나 유료 AI 요청을 시험 삼아 반복하지 않는다.

## 10. 설정 및 제출 안전 원칙
운영자가 제공하는 개인 설정과 인증 자격은 프로젝트 및 제출물 밖의 승인된 위치에 둔다. 키·토큰·비밀번호·실제 사용자 정보를 코드, 문서, Git, 캡처 및 도움정보에 기록하지 않는다. SDP 설정이 없는 경우 임의로 만들지 않는다.
21·22단계는 프로젝트 최상위에서 학생 문서와 해당 단계 변경을 커밋한다. git rev-parse HEAD로 확인한 40자리 커밋과 저장소 주소를 ALEPH 과제 화면에 직접 입력한다. 필요한 경우 공식 원문 전달 도구로 해당 커밋의 JSON을 프로젝트 밖에 생성한다. 서버의 원문 검토는 실제 명령 실행이나 시연 성공 인증이 아니다.

## 11. 참고한 제공 원문
- on-client/README.md
- on-client/package.json
- on-client/tools/start-alekov.ps1
- on-client/docs/STUDENT_LAUNCH_GUIDE.md
- on-client/docs/CONNECTION_TROUBLESHOOT.md
- on-client/src/server.mjs
- on-client/public/app.js
- on-client/student/extension.mjs
- 최상위 package.json 및 package-lock.json


## 12. 21단계 실제 실행 재현 기록
- 확인일: 2026-12-21
- 기준 커밋: 99b6ec9a343a51c842e5989c128648f6fd310c56
- 새 Windows PowerShell 5.1 창에서 공식 실행 도구 실행 성공.
- 계정 연결 준비 완료 메시지 및 5189 포트 서버 응답 확인.
- http://127.0.0.1:5189/ 브라우저 접속 성공.
- 보호 현황, renderIdentity, renderStatus, renderAiConnection, renderVulnerabilities 표시 확인.
- ENGINE_NOT_CONNECTED 및 disconnected 상태를 실제 화면에서 확인. 연결 성공으로 판정하지 않음.
- 실제 버튼 이름: 계정 연결 시작, 로그인 확인 완료, 현재 로그인 확인, AI 연결 시작, AI 연결 점검, 설치 패키지 조회.
- AI 연결 점검 전 및 패키지 조회 전(idle) 표시 확인.
- 실제 SDP 연동, AI 모델 호출, 보안 조치 집행, OSV 조회는 미확인.
- Ctrl+C로 실행을 종료한 뒤 동일한 실행 도구로 재실행하여 5189 포트 정상 응답 및 시작 메시지를 확인했다. 실제 AI 및 SDP 연결은 미확인이다.



## 13. 마지막 총공세 5일차 — 처음 실행하는 사람을 위한 보충 안내 (2026-12-22)

이 절은 기존 21단계 안내의 보충이며, 4일차 커밋 `ec1e1ef10f3df195a7c85dc91f8f3e2c50520ac6` 기준이다. 로컬 PC 상태 관제에 필요한 최소 실행 절차를 안내한다. 포장하지 않고 프로젝트 폴더에서 실행한다. 기존 제출 및 프로젝트는 유지한다.

### 13.1 준비 및 실행 (Windows, 일반 사용자 PowerShell)

Git 및 Node.js 24.19.0을 준비한다. 시작 도구 지원 범위는 Node.js 22~24이며 26은 지원 범위 밖이다. 관리자 권한이나 시스템 실행 정책 변경은 필요하지 않다. GitHub 저장소에 접근 권한이 있어야 한다.

새로 받는 경우만 아래 명령을 한 줄씩 실행한다. 새 폴더 이름이 이미 있으면 다른 이름을 선택한다.

```powershell
cd "$HOME\Desktop"
git clone https://github.com/ohrai2da-rgb/choi-bujang-secret-vault.git keshev-day5-review
cd keshev-day5-review
git checkout --detach ec1e1ef10f3df195a7c85dc91f8f3e2c50520ac6
```

기존 작업자는 위 clone 및 checkout을 생략하고 자신의 기존 프로젝트 폴더로 이동한다. 변경 사항이 없는 main 브랜치에서만 `git pull --ff-only origin main`으로 동기화한다. 변경 사항이 있으면 중단하고 보존한다.

```powershell
git rev-parse HEAD; git status --short
node --version; npm.cmd --version
```

fnm이 이미 설치되어 있고 Node.js 24.19.0이 없다면 `fnm install 24.19.0`을 실행한다. 설치되어 있으면 다시 설치하지 않는다. 학원 PC에서는 아래 명령으로 전환했다.

```powershell
fnm env --shell powershell | Out-String | Invoke-Expression; fnm use 24.19.0
```

집 PC에서 fnm 경로를 찾지 못했을 때는 아래 방식으로 설치된 실행 파일을 확인한 후 현재 창에서만 PATH를 설정했다. True가 아니면 다음 줄을 실행하지 말고 실제 설치 경로를 확인한다.

```powershell
$nodeDir = "$env:APPDATA\fnm\node-versions\v24.19.0\installation"; Test-Path "$nodeDir\node.exe"
$env:Path = "$nodeDir;$env:Path"
node --version; npm.cmd --version
```

프로젝트 최상위에서 문법 검사를 수행한다. on-client 외부 의존성 설치는 필요하지 않다.

```powershell
npm.cmd --prefix on-client run check
cd on-client
$env:ON_PORT = "5194"; npm.cmd start
```

마지막 명령은 집 PC에서 성공한 로컬 개발용 실행 방식이다. 제공 시작 도구의 계정 연결 자동 준비 및 비밀 환경변수 필터링 절차와 동일하지 않으므로, 개인 키나 토큰이 없는 일반 작업 환경에서만 사용한다. AI/SDP 연결이 필요한 경우 제공 안내와 담당자의 승인 절차를 따른다. 직접 실행은 연결 성공을 의미하지 않는다. 서버 실행 창을 유지한 상태에서 브라우저 주소창에 http://127.0.0.1:5194/ 를 직접 입력한다. 포트가 사용 중이면 다른 프로그램을 종료하지 말고 새 번호를 선택하고 주소도 일치시킨다. 서버 중지는 해당 실행 창에서 Ctrl+C를 사용한다. 포장 명령은 실행하지 않는다.

### 13.2 화면 확인 순서

1. 보호 현황의 학생 상태·알림 영역에서 PC 상태 변화 추이와 통합 보안 현황을 찾는다. 제공 공통 UI와 학생 구현 표시를 구분한다.
2. 다시 조회 버튼을 누른다. 조회 중에는 중복 실행이 제한되고, 완료 후 실제 측정값과 KST 측정 시각이 표시된다.
3. 다시 조회를 총 세 번 수행하여 CPU·메모리 추이와 측정 기록을 확인한다. 새로고침하면 탭 내 기록은 초기화된다.
4. 네트워크 개수, 방화벽 세 프로필, 최근 24시간 Windows 경고·오류 집계를 확인한다. 경고·오류 건수는 침해나 공격 탐지 결과가 아니다.
5. SDP 미연결과 PC 실측 성공이 독립적으로 표시되는지 확인한다. 조회 실패 시 확인 불가 및 안내를 읽는다. 예시값으로 대체하지 않는다.
6. Tab으로 다시 조회 버튼에 이동하고 Enter로 실행한다. 보안 상태 기록의 전체 선택 상자로 이동하여 방향키로 조회·주의·확인 불가를 선택한다. 해당 기록이 없다는 표시도 정상이다.

### 13.3 실제 발생 오류와 대응

| 오류 | 원인 분류 | 다음 행동 |
|---|---|---|
| Node v26.14.0 | 실행 환경 | 지원되는 v24.19.0으로 전환 |
| PSSecurityException (npm.ps1 또는 시작 스크립트) | 실행 환경/안내 | npm.cmd 사용 및 위 로컬 실행 순서 참고; 시스템 보안 정책 변경 금지 |
| fnm 명령어 인식 실패 | PATH | 설치 파일 경로 확인 후 현재 창에서만 PATH 설정 |
| ERR_CONNECTION_REFUSED | 서버 미응답 | 실행 창 오류와 포트 확인 후 주소 일치 여부 확인 |
| MODULE_NOT_FOUND (별도 수정 파일) | 다운로드 위치/안내 | 파일 존재 확인; 현재 완성된 Git 소스 실행에는 수정 파일 불필요 |
| 여러 줄이 역순으로 입력됨 | 입력 방식 | Ctrl+C로 미완성 입력 취소, 명령을 한 줄씩 실행 |
| ENGINE_NOT_CONNECTED | 외부 연결 미확인 | PC 실측과 분리; 담당자에게 연결 설정 확인 |

집 PC에서 실제로 겪은 실행 환경 문제를 반영하였다. 핵심 앱 코드 오류로 확인된 것은 없으나 모든 실패 경로가 검증된 것은 아니다. 독립된 다른 사용자의 실행은 아직 미검증이다. 오류를 공유할 때 계정 정보, 키, 토큰은 제외한다.

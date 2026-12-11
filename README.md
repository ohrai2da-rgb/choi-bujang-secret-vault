# BYTE BACK 방어전 시작 틀 R5

이 저장소는 1단계에서 학생 본인이 GitHub 저장소와 Vercel 배포를 만드는 출발점입니다. 포함된 메모 네 건은 가상 자료입니다. 실제 학생 자료, 토큰, 비밀키를 넣지 마세요.

## 학생이 하는 일: 세 걸음

1. GitHub 계정을 만듭니다.
2. 방어전 1단계 카드의 **Deploy** 버튼을 누릅니다. Vercel에 GitHub로 로그인하고, 새 저장소가 **본인 계정의 Public 저장소**인지 확인한 뒤 Deploy를 누릅니다.
3. 배포가 끝나면 화면에 나온 `https://…vercel.app` 주소를 방어전 1단계 카드에 붙여넣고 제출합니다. 저장소 주소나 설정 파일은 적지 않습니다.

배포가 끝나면 `/`에서 점령된 가상 자료실을 볼 수 있습니다. `/data.json`에는 같은 가상 메모가 공개됩니다. 이 공개 상태를 확인하는 것이 1단계의 출발점입니다. 1단계 접수와 심판 판정은 포털에서 확인합니다.

## 시작 틀의 자동 처리

`vercel.json`은 정적 결과물 `public`을 배포합니다. 빌드 명령 `npm run build`는 Vercel이 제공하는 GitHub 저장소 소유자·이름, 커밋 SHA, 배포 URL을 검증하고 `public/aleph.json`을 생성합니다. 이 값이 없으면 빌드가 실패하므로, 성공한 것처럼 빈 주소를 내보내지 않습니다. `aleph.json`의 내용만으로 저장소 소유권이나 방어 성공을 인정하지 않습니다. 심판이 공개 저장소의 실제 커밋과 배포된 자료를 따로 대조해야 합니다.

`aleph.config.json`의 `repoUrl`과 `publicAppUrl`은 이전 제출 묶음 방식의 자리표시자입니다. 1단계에서는 학생이 편집하지 않습니다. 2단계 이후 코딩 도구가 필요한 설정과 보호 기능을 단계별로 작성합니다. `npm run bundle`과 `bundle-notes.json`도 1단계의 세 걸음에는 포함되지 않습니다.

로컬에서 가상 화면만 확인할 때는 `npm run build -- --local`을 사용합니다. 로컬 실행은 Vercel 배포나 심판 접수를 증명하지 않습니다. 저장소의 `src/attack-check.mjs`는 실제 배포가 된 뒤 `/data.json`을 비로그인으로 요청해 공개 가상 메모의 확인 표시를 읽습니다.

## 다음 단계의 코딩 도구에 전달할 규칙

[AGENTS.md](AGENTS.md)를 먼저 읽히고 한 번에 한 제작 단위만 요청하세요. 2단계부터는 자료 보호를 구현할 때 `public/data.json`을 복사하는 1단계 빌드 흐름도 함께 바꿔야 합니다. 3단계 이후의 로그인, 허용 경로, 5단계의 원본 API 주소, 6단계 이후 정책 규칙은 해당 단계 원고와 계약에 맞춰 추가합니다. 비밀번호·토큰·서버 전용 키·실제 학생 기록을 코드, Git, 제출 묶음에 넣지 않습니다.

`src/decider.mjs`와 `src/detect.mjs`의 로컬 시험은 반 엔진이나 운영 심판의 결과가 아닙니다. 1단계 이후 제출 묶음 계약 `aleph.defense.submission.v2`는 `scripts/bundle.mjs`에 남아 있으며, 코딩 도구가 해당 단계의 최신 배포 주소와 Git 원격을 맞춘 뒤 사용합니다.

## 2단계 서버 자료 이전

Supabase notes 테이블의 RLS 및 anon/authenticated SELECT 차단을 SQL Editor에서 확인했다. Vercel 서버 환경변수 SUPABASE_URL, SUPABASE_SECRET_KEY를 설정한다. 화면은 /api/notes에서 가상 자료를 읽는다. 이 API는 아직 로그인 없이 접근 가능하며 실제 개인정보를 넣으면 안 된다. 배포 후 검증은 별도로 수행한다.

### 검증 결과 및 재현 절차

- 기존 main의 가상 메모 네 건과 Preview 화면의 제목 및 본문이 일치했다.
- Preview f240589에서 /data.json은 404, /api/notes는 200, /aleph.json은 step 2 및 실제 커밋을 반환했다.
- 브라우저 Network 응답 헤더에서 Content-Security-Policy와 X-Content-Type-Options: nosniff를 확인했다.
- 최신 소스 검사: GitHub 최신 커밋의 파일에서 기존 가상 메모 본문을 검색하고, 로컬에서는 git grep -n -F로 각 원문을 검사한다. 배포에서는 /data.json 및 정적 결과물을 확인한다.
- 남은 약점: /api/notes는 인증 없이 읽을 수 있다. 과거 공개 커밋과 이전 배포의 노출은 해결되지 않았다. 운영 배포와 심판 판정은 별도 확인이 필요하다.

## 3단계 로그인 및 메모 관리

- Supabase Auth 이메일 로그인과 로그아웃, 서버 토큰 검증을 연결했다.
- 메모 목록 및 상세 API와 추가·수정·삭제 기능을 구현했다. 서버에서 확인한 사용자 ID를 소유자로 사용한다.
- Preview 화면에서 로그인 전 메모 숨김, 로그인 후 기존 메모 네 건 표시, 추가 및 수정, 로그아웃 후 관리 화면 숨김을 확인했다.
- 삭제 결과 및 계정 간 접근 제한은 별도 검증이 필요하다. Preview 비로그인 HTTP 요청은 Vercel 보호 기능의 302 응답으로 인해 API 자체의 인증 오류를 확인하지 못했다.
- 운영 배포 후 npm run bundle로 실제 공개 API 인증 오류, 정적 자료 제거, 배포 식별 정보 및 보안 헤더를 확인한다. 자기 점검은 심판 판정이 아니다.
- 기존 공개 이력과 이전 배포의 노출은 해결되지 않았다. 실제 개인정보는 저장하지 않는다.

## 4단계 소유권 보호

- 서버의 인증 사용자 ID 기반 소유권 필터를 유지한다.
- A 가상 메모 4건, B 가상 메모 1건의 계정별 목록을 화면에서 확인했다.
- authenticated에 SELECT, INSERT, UPDATE, DELETE 권한을 부여하고 anon 권한을 제거했다. RLS 정책 네 개에 auth.uid() = owner_id 조건을 적용했다. UPDATE는 USING 및 WITH CHECK 모두 적용했다.
- SQL 모의 인증 조회에서 A 4건, B 1건 및 B의 타인 메모 0건을 확인했다. B 본인 UPDATE 1건을 롤백 방식으로 확인했다.
- B 화면에서 테스트 메모 추가 및 삭제 후 기존 1건 보존을 확인했다. 화면 수정 중간 결과와 상세 API의 계정 간 거부, 소유권 변경 거부는 별도 검증이 필요하다.
- service_role은 RLS를 우회하므로 서버 소유권 필터를 유지한다.


## 5단계 — 자료 요청을 서버 한곳으로 모읍니다

- 브라우저 메모 CRUD는 기존 Vercel API 경로를 유지한다.
- public.notes의 PUBLIC, anon, authenticated 권한을 회수하고 service_role CRUD 권한을 유지했다.
- 유효 권한 검사에서 anon 및 authenticated의 CRUD 권한은 모두 false, service_role은 모두 true였다.
- 권한 회수 후 A 계정의 기존 메모 4건 조회를 확인했다.
- 공개 소스의 서버 전용 키 패턴 검색 결과는 없었다. 로그인용 공개 키는 유지한다.
- originalApiUrl 및 5단계 설정을 등록했다. 권한 회수 후 전체 CRUD 재검증과 운영 배포 검증은 별도로 진행한다.

## 5단계 완결성 보완 (검증 전)
브라우저 SDK 및 공개 키 설정 파일 생성을 제거하고 `/api/auth`에서 로그인·갱신·로그아웃을 처리합니다. 기존 `/api/notes` 소유권 검사는 유지합니다. `npm run build -- --local` 및 브라우저 로그인/로그아웃과 메모 CRUD를 검증해야 합니다. 실제 심판 판정은 아직 확인하지 않았습니다.

## 6단계 저장점 — 등록 기기 판정
`src/decider.mjs`는 엔진이 확인한 `deviceRegistered === true`인 요청만 허용하며, 나머지는 `device_not_registered`로 거부합니다. `RULE_IDS`에는 `device_registered`를 등록했습니다. 학생 PC에서 `npm run decider:test` 실행 결과 등록 기기 정상 요청과 미등록 기기 가상 요청 모두 통과했습니다. 이는 로컬 가상 요청 시험이며 실제 엔진 접속 또는 심판 판정 증거가 아닙니다. 기존 자료실과 인증, 메모 API 및 XDR 결과는 유지합니다.

## 7단계 저장점 — 복합 이상 접속 추가 확인
등록 기기 규칙을 유지하고, 가상 복합 위험 신호에 `step_up_required` 규칙을 적용합니다. 지역 하나만으로 차단하지 않습니다. 학생 PC에서 `npm run fixture:7`의 정상 allow 및 복합 이상 step_up, `npm run decider:test`의 네 가지 판정이 모두 통과했습니다. 현재 실제 신호 출처는 none이며 실제 위치 탐지 및 재로그인 연동은 확인되지 않았습니다. 가상 추가 인증 결과는 운영 심판 증거가 아닙니다.

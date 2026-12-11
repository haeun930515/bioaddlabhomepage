# AGENTS.md — 바이오애드랩 홈페이지

이 프로젝트에서 작업하는 AI가 가장 먼저 읽는 파일이다. 지침서의 내용을 여기에 옮겨 적지 않는다. 지침서의 위치, 이 프로젝트의 범위와 예외, 진행 상태만 적는다.

## 1. 지침서

| 문서 | 위치 | 이 프로젝트에 적용하는 범위 |
|---|---|---|
| `WEB-PROJECT-GUIDE.md` (v1.0, 2026-12-10) | `~/Documents/회사/작업중/공통지침서/WEB-PROJECT-GUIDE.md` | 유형 A: 0~9장, 11장, 12장. 9-4절(기존 사이트 리뉴얼) 적용. 3장(Figma)은 해당 없음 — 디자인 기준은 승인된 정적 시안(2절) |
| `bioaddlab-seo-aeo-geo-neo-guide.md` (v1.3, 2026-12-10) | `~/Documents/회사/작업중/공통지침서/bioaddlab-seo-aeo-geo-neo-guide.md` | 기업·브랜드: WEB-PROJECT-GUIDE 7-1절의 표. 9장(의료광고 표현) 제외, 사실만 쓴다 |

- 작업을 시작하기 전에 두 문서를 끝까지 읽는다.
- 지침이 서로 다르면 `WEB-PROJECT-GUIDE.md` 0-3절의 우선순위를 따른다.
- 지침서 원본은 고치지 않는다. 이 프로젝트만의 예외는 6절에 적는다.

## 2. 프로젝트

- 프로젝트명 / 영문명: 바이오애드랩 홈페이지 / bioaddlab
- 작업 유형: A. 전체 리뉴얼 (운영 중인 도메인 유지, WEB 9-4절)
- 업종: 기업·브랜드
- 프로젝트 폴더: `~/Documents/회사/작업중/1118_바이오애드랩홈페이지`
- 소스코드 폴더: `~/Documents/회사/작업중/1118_바이오애드랩홈페이지/바이오애드랩홈페이지__code` (저장소 haeun930515/bioaddlabhomepage)
- 작업 브랜치: `renewal-1211` (origin/main 20bcbf6에서 2026-12-11 생성). main·운영 사이트는 건드리지 않는다
- 운영 주소: https://www.bioaddlab.com
- 디자인 기준: Figma 대신 승인된 정적 시안 `~/Documents/회사/작업중/1109_회사홈페이지/bioadd__code` (저장소 UKYUNGAH/bioadd, 커밋 e2fbe47). 시안 작업 기록은 `~/Documents/회사/작업중/1109_회사홈페이지/CLAUDE.md`
- 스택: 기존 저장소 — Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 3. 새 페이지는 시안의 HTML·CSS·JS(three.js, Lenis, View Transition)를 옮긴 것 (6절 예외 참고)
- 배포: Vercel(운영 main 연결). 배포와 Push는 사용자가 요청할 때만 한다

## 3. 작업 범위

여기에 "포함"으로 적힌 것만 만든다.

| 항목 | 포함 여부 | 비고 |
|---|---|---|
| 페이지 | 포함: 메인, 회사소개, 병원사업, 광고사업, AI 검색, 비전 AI, 포트폴리오(메디컬보드), 병원 홈페이지, 문의 | 경로 `/` `/about` `/hospital` `/advertising` `/ai` `/ai-vision` `/works` `/websites` `/contact` |
| 검색 최적화 | 포함 | 기업·브랜드 기준 |
| 블로그 | 사내 CMS 연동 (기존 유지) | 경로: `/blog`. 기존 목록·글·feed.xml·blog sitemap 유지 |
| FAQ | 기존 유지 | 경로: `/faq`, `/faq/[slug]` |
| 관리자 | 미포함 | 블로그 발행은 사내 CMS(bioaddlab-cms.vercel.app) |
| 문의·예약 폼 | 문의 폼 포함, 예약 미포함 | 기존 메일 API(`src/pages/api/contact.ts`)에 연결. CTA: 문의 페이지, 전화 02-2038-0088, 메일 |
| 회원가입·로그인 | 미포함 | |
| 다국어 | 미포함 | 영문 버전 여부 미정 |

현재 작업:

- 이번 요청: 승인된 시안 9페이지 전체를 이 저장소로 이식 (사용자 2026-12-11)
- 수정할 수 있는 범위: 소스코드 폴더 전체(작업 브랜치 안). 시안 저장소는 읽기만 한다. 변환 도구는 저장소 밖 `../도구/`

## 4. 진행 상태

유형 A:

| 단계 | 상태 | 날짜 |
|---|---|---|
| 분석과 계획 보고 | 완료 (정적 시안 단계) | 2026-12-10 |
| 헤더·푸터 | 완료 (시안·이식) | 2026-12-11 |
| 메인 페이지 구현과 검수 | 완료 (시안 QA·이식, 시안과 나란히 비교) | 2026-12-11 |
| 메인 검수 요청 | 완료 (시안) | 2026-12-11 |
| **메인 페이지 승인** | 승인 (정적 시안 기준, 사용자가 전체 이식 지시) | 2026-12-11 |
| 서브페이지 | 완료 (시안·이식) | 2026-12-11 |
| 기능과 검색 최적화 | 이식 반영 (문의 메일 연결, 사이트맵·301, 메타·JSON-LD 공용 함수). 남은 것은 완료 보고의 결정 항목 | 2026-12-11 |
| 이식 커밋·푸시 | 완료 (renewal-1211 브랜치 2e3d729·5d4024e, main·운영 사이트는 그대로) | 2026-12-11 |
| 전체 검수와 완료 보고 | 대기 (Production Build QA 뒤 noindex 해제는 사용자 결정) | |

"메인 페이지 승인"이 "승인"이 아니면 서브페이지를 시작하지 않는다. 사용자가 대화에서 승인한 경우에만 "승인"으로 바꾼다.

## 5. 보호 대상

운영 main(20bcbf6)을 분석해서 확인한 내용이다. 여기 적힌 것은 바꾸지 않는다.

- 유지할 URL 구조: `/blog`, `/blog/[slug]`, `/blog/feed.xml`, `/faq`, `/faq/[slug]`, `/feed`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt`. 없어지는 `/service`, `/content`는 가장 가까운 새 페이지로 301 (WEB 9-4절)
- 추적 코드: GA4 (`src/app/googleAnalytics.tsx`, 루트 layout에서 환경변수로 켬)
- 검색엔진 소유확인 코드: 구글, 네이버 (루트 layout의 `<head>` meta)
- 유지할 기능: 블로그(사내 CMS에서 받아 옴), FAQ, RSS 피드, llms.txt, 문의 메일 API
- 건드리지 않는 파일·폴더: `src/app/blog/`, `src/app/faq/`, `src/app/feed/`, `src/app/llms.txt/`, `src/app/llms-full.txt/`, `src/content/`, `public/robots.txt`의 기존 항목(더하기만)

## 6. 프로젝트별 특이사항

- 사이트 정보(SEO 가이드 2장의 변수): 시안 `assets/site-config.js` 한 곳 (표시명 바이오애드랩, 영문 BIOADDLAB, 법인명 바이오애드랩 주식회사, 사업자등록번호 261-86-02932, 대표이사 전해성, 서울 강남구 학동로3길 27 메르디엠타워 2층, 02-2038-0088, admin@bioaddlab.com, SITE_URL https://www.bioaddlab.com). 이식 뒤에는 저장소 안 한 곳에서 관리
- 지침서 예외 (사용자 승인 2026-12-10, 시안 단계에서 정함):
  1. Lenis 부드러운 스크롤은 3D·고정 스크롤 장면이 있는 페이지(메인·회사소개·병원·광고·비전 AI·포트폴리오 2개)에만. wheelMultiplier 1, 강제 스냅 없음, 터치는 기본, reduced-motion이면 끔 (WEB 5-3)
  2. 메인 본문 기본 정보 블록 대신 9개 페이지 공통 푸터 `<address>`와 문의 페이지 본문으로 대응 (SEO 6-2). 메인 FAQ 없음
  3. 브레드크럼: 한 단계짜리 서브페이지 8곳은 생략(화면·BreadcrumbList 모두), 블로그에만 둔다 (SEO 4-3). 숨김 처리는 쓰지 않는다
  4. 메인 인트로 동안 헤더·히어로 숨김 (WEB 5-3, SEO 3-6 2번). 조건: 스크립트가 켜졌을 때만, 스크롤·휠·키 입력이 오면 즉시 종료, 두 번째 방문은 짧게, reduced-motion은 끝 상태
  5. 시안 단계에서는 AGENTS.md를 저장소에 두지 않았다. 이식 단계부터 이 파일을 쓴다 (2026-12-11 사용자 지시)
  6. WEB 2-1·2-4·5-4 (Tailwind CSS 4, Motion) 적용 안 함: 지금 저장소 스택(Tailwind 3 등)을 유지하고, 새 페이지는 승인된 시안의 CSS·JS(three.js 3D, Lenis, 직접 쓴 스크롤 연출)를 그대로 옮긴다 (사용자 승인 2026-12-11)
  7. 패키지 매니저는 npm. `yarn.lock` 삭제, `package-lock.json`만 둔다 (사용자 2026-12-11)
- 지침서 예외 (확인 필요):
  - Next.js 버전: 15.3.6 유지 (사용자 2026-12-11 "냅둬"). 단 보안 권고는 15.3.6 자체의 취약점이고 같은 15.3 안의 패치 버전으로 올리면 해결된다는 설명을 사용자에게 다시 드림 — 최종 결정 대기
- 결정 사항:
  - 2026-12-10 두 색 #0c0d0d·#ecedea + 밝은 바탕 작은 글자 #5f625e, 헤더는 바탕 없이 섹션에 따라 글자색 전환, 숨지 않는 접힘형(로고+문의하기+햄버거)
  - 2026-12-11 펼친 메뉴는 영어만(About·Hospital·Advertising·AI·Works·Blog ↗·Contact), 곡선 판. 다음 페이지 링크는 메뉴 순서
  - 2026-12-11 시안 noindex는 이식 브랜치에서도 유지. 정식 오픈 때 사용자 결정으로 해제
- 확인 필요:
  - 메인 히어로 정의 문장 초안 (대표 확인 전)
  - 사업 페이지 FAQ 초안 (`../../1109_회사홈페이지/자료/FAQ초안_1210.txt`, 대표 확인 전)
  - 병원 수 1,500(소개서는 1,450), 주주사별 연결 분야, AI 진행 과정·자주 묻는 질문 문구
  - 주주사 로고 파일, 디자인팀 작업물 이미지
  - 문의 폼 실제 전송 대상 메일 주소
  - 예전 운영 코드에 공개된 Gmail 앱 비밀번호 새로 발급 (사용자 할 일)
- 이식 뒤 결정 대기 (2026-12-11 완료 보고):
  - noindex 해제 시점 (`src/config/site.ts`의 `noindex: true`, 정식 오픈 때)
  - 문의 폼 안내 문구 ("보내는 중입니다." / 실패 시 02-2038-0088 전화 안내) 그대로 쓸지
  - 301 대상: `/service` → `/advertising`, `/content` → `/works` 맞는지
  - FAQ 페이지는 아직 옛 헤더·푸터 (보호 대상이라 손대지 않음)
  - llms.txt·FAQ·피드의 옛 정보 (1,200여 곳, 메리디엠타워, 옛 메일·링크) 고칠지
  - 옛 홈 전용 public 파일 98개 삭제 여부 (목록 `../../1109_회사홈페이지/자료/확인캡처_이식1211/옛홈전용_지울후보_public.txt`)
  - three.js·Lenis를 CDN으로 둘지 저장소 안에 둘지
  - 404 페이지 새 디자인
  - 사이트 정보가 `src/config/site.ts`와 시안 `assets/site-config.js` 두 곳 — 하나로 모을지
  - 실제 기기(아이폰·안드로이드·태블릿) 확인

## 7. 실행과 환경변수

- 설치: `npm install`
- 개발 서버: `npm run dev` → http://localhost:3000
- 빌드와 실행: `npm run build` → `npm run start`
- 검사: `npx tsc --noEmit`, `npm run lint`
- 시안 → 이 저장소 옮기기: `node ../도구/port1211.mjs` (시안을 고친 뒤 다시 돌린다)
- 환경변수(이름과 용도만 적는다. 값은 적지 않는다):
  - `NEXT_PUBLIC_GOOGLE_ANALYTICS` — GA4 측정 ID
  - `NEXT_PUBLIC_SITE_URL` — 사이트 주소
  - `NEXT_PUBLIC_CMS_URL` — 블로그 글을 받아 오는 사내 CMS 주소
  - `CONTACT_GMAIL_USER`, `CONTACT_GMAIL_APP_PASSWORD`, `CONTACT_TO` — 문의 메일 발송 계정·앱 비밀번호·받는 주소

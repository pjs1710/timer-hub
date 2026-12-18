# CLAUDE.md — 토이 프로젝트 허브 사이트

## 0. 이 문서 사용법
- 이 파일은 프로젝트 루트에 둔다. Claude Code가 세션마다 자동으로 읽는다.
- 첫 세션 시작 프롬프트: "CLAUDE.md를 읽고 Phase 1부터 진행해. 각 Phase가 끝나면 검수 결과를 보고하고 멈춰."
- Phase를 끝낼 때마다 §9 진행 로그를 갱신한다.

## 1. 프로젝트 개요
- 목적: 직접 만든 토이 프로젝트(Windows 앱, 웹앱, 미니게임)를 무료로 배포하고 관리하는 링크 허브 겸 포트폴리오
- 프로젝트 목록은 빈 상태로 시작하고, 프로젝트를 하나씩 추가한다. 각 프로젝트는 데모 영상으로 어떤 프로젝트인지 설명한다 (§6 `demo`)
- 유입 경로: 인스타그램 프로필 링크 → 모바일 인앱 브라우저 방문이 대부분
- 참고 사이트: hyeon-bit.vercel.app
    - 가져올 것: 정보 구조만 (원페이지, 상단 바, 히어로, 프로젝트 카드 목록, Contact, 푸터)
    - 차별화할 것: 화면 전환, 기기에 맞는 다운로드 흐름, 인앱 브라우저 대응, 탐색 UX (§5)

## 2. 절대 규칙 (저작권)
- 기존 애니메이션/만화/게임 캐릭터, 로고, 상표(예: 치이카와/먼작귀, 귀멸의 칼날)를 코드, 이미지, SVG, 텍스트에 사용하지 않는다.
    - 치이카와는 원작자와 권리사가 2차 창작을 포괄적으로 허락하는 공식 가이드라인을 공개하지 않았다. 공개 배포하거나 포트폴리오로 쓰면 침해 리스크가 있다.
- 마스코트, 아이콘, 일러스트는 전부 오리지널로 새로 디자인한다. 기존 캐릭터의 특징적 요소(귀 모양, 얼굴 비율, 색 조합 등)를 조합해 연상되게 만드는 것도 금지.
- 사용자가 직접 정식 라이선스를 받은 에셋은 `public/licensed/`에만 두고, 공개 저장소에는 커밋하지 않는다(.gitignore).

## 3. 기술 스택
- Next.js 최신 안정 버전 (App Router), TypeScript strict, Tailwind CSS
- Vercel 기본 빌드 (static export 사용 안 함, intercepting routes를 쓰기 위해)
- 애니메이션: motion (구 Framer Motion)
- UI 기본 컴포넌트: shadcn/ui (Dialog, Drawer, Command, Toast, Tabs)
- 폰트: Pretendard Variable, 숫자는 tabular-nums
- 분석: 사용하지 않음 (2026-12-18 결정, 필요해지면 Vercel Web Analytics)
- 개발 환경: IntelliJ IDEA 2026.1 이상 (무료 JS/TS/React 지원), Claude Code JetBrains 플러그인
- 패키지 매니저: pnpm (없으면 npm)

## 4. 페이지 구조
1. 상단 바 (sticky): 로고, 앱(#projects), 문의(#contact), 인스타그램, 테마 토글, ⌘K 검색 버튼
2. 히어로: H1 인사말 + 한 줄 소개 + 오리지널 마스코트 인터랙션 (§5-5)
3. 최근 업데이트 타임라인 (§5-4)
4. 프로젝트: 필터 칩 + bento 그리드 (대표 1~2개는 큰 카드)
5. Contact: 인스타그램 DM 안내, mailto 이메일
6. 푸터: 로고, © 연도, 인스타그램, 맨 위로
7. /projects/[slug]: 상세 화면. 직접 접근하면 전체 페이지, 목록에서 열면 모달/바텀시트

### 프로젝트 카드
- 썸네일(16:9 WebP, lazy, blur placeholder). 썸네일이 없으면 가짜 데스크톱 창 프레임("— □ ×")으로 대체
- 플랫폼 배지, 상태 배지(NEW/UPDATED/임시/지원 종료), H2 제목, 한 줄 설명, 주요 버튼, 상세 보기
- 외부 링크는 target="_blank" rel="noopener noreferrer"

## 5. UX 요구사항 (차별화 핵심)
### 5-1. 화면 전환
- 카드 → 상세: 썸네일과 제목이 상세 화면 헤더로 이어지는 shared element 전환 (motion layoutId, 또는 View Transitions API + 미지원 브라우저는 fade로 대체)
- 데스크톱은 모달(intercepting route로 URL 유지), 모바일은 바텀시트(스와이프로 닫기, 뒤로가기로 닫힘)
- 스크롤 진입 시 카드 stagger 등장 (40~60ms, 한 번만 실행)
- 모션 duration 200~350ms, prefers-reduced-motion을 따름

### 5-2. 탐색
- 필터 칩: 전체 / Windows / Web / 게임 (layout 애니메이션). Mac은 지원하지 않는다 (2026-12-18 결정)
- ⌘K / Ctrl+K 커맨드 팔레트: 프로젝트 검색 + 바로 실행/다운로드
- 데모 영상(§6 `demo`)
    - 카드: 파일 영상이면 muted loop 미리보기. 데스크톱은 hover, 모바일은 화면 진입 시 재생. YouTube면 썸네일만 표시
    - 상세 화면: 컨트롤이 있는 플레이어로 전체 재생 (YouTube는 youtube-nocookie 임베드, 클릭 전까지 iframe을 로드하지 않음)

### 5-3. 다운로드 흐름
- 버튼 옆에 버전, 파일 크기, 업데이트일 표시. 다운로드를 누르면 토스트 + Windows 경고 안내 링크(`/help/windows-warning`: SmartScreen, 브라우저 다운로드 경고, 인앱 브라우저, 해시 확인)
- 상세 화면: 설치 방법, 시스템 요구사항, 변경 이력, SHA-256 해시(표시만)
- 하지 않기로 함 (2026-12-18 결정, 필요해지면 다시 검토): OS 감지로 주 버튼 바꾸기, 모바일 "PC에서 열기", 인앱 브라우저 배너, 해시 복사 버튼, 분석 이벤트

### 5-4. 업데이트 피드
- 히어로 아래 가로 타임라인 (updatedAt 기준 최신 5개)
- 마지막 방문 이후 업데이트된 카드에 점 표시 (localStorage, 반드시 try/catch로 감쌈)

### 5-5. 히어로 마스코트
- 오리지널 SVG 마스코트가 커서나 스크롤에 반응
- 마스코트를 클릭하면 랜덤 프로젝트를 추천하는 이스터에그
- 계절 파티클 효과 (사용자 결정으로 추가, 2026-12-18)
    - 한국 기준 계절: 봄(3~5월) 벚꽃잎, 여름(6~8월) 비, 가을(9~11월) 낙엽, 겨울(12~2월) 눈
    - 콘텐츠 앞 레이어(canvas, z-30, 상단 바 아래, pointer-events 없음). 다크/라이트 테마 모두에서 보이는 색
    - `data-pile`을 붙인 제목의 실제 텍스트 줄 위에 쌓인다 (눈은 둥근 더미, 벚꽃잎·낙엽은 눕혀 쌓임, 비는 물방울이 맺히고 튐)
    - 쌓인 것이 있으면 오른쪽 아래에 치우기 버튼(눈 치우기/벚꽃잎 쓸기/빗방울 닦기/낙엽 쓸기). 누르면 쌓인 것이 떨어져 나감
    - 리사이즈 등으로 줄 구성이 바뀌면 쌓인 것은 초기화
    - prefers-reduced-motion이면 끔. 탭이 숨겨지면 멈춤. 첫 렌더 이후(idle) 시작해 LCP에 영향 없게
    - 화면 크기에 비례해 개수 제한 (모바일 성능)
    - 오른쪽 아래 계절 버튼 → 메뉴(자동 / 봄 / 여름 / 가을 / 겨울 / 끄기). 선택은 localStorage `season-choice`에 저장 (try/catch)
    - 자동일 때만 `?season=spring|summer|autumn|winter`로 미리보기

### 5-6. 디자인 토큰과 접근성
- 다크 기본(#191d20) + 라이트 테마, system 기본값, 첫 렌더에서 테마가 깜빡이지 않게 처리
- 색, 간격, radius, 모션 duration/easing을 CSS 변수로 정의하고 Tailwind theme에 연결
- WCAG AA 대비, 키보드 포커스 링, 모달/시트 포커스 트랩, 터치 타깃 44px 이상
- 모바일 우선. 360px(인스타 인앱 브라우저) 기준으로 검수

## 6. 데이터 모델
모든 프로젝트는 `src/data/projects.ts` 한 파일에서 관리한다. 항목만 추가하면 카드와 상세 화면이 생겨야 한다.

```ts
type Platform = 'windows-portable' | 'windows-installer' | 'web' | 'mobile-web';  // Mac 미지원
type ActionKind = 'download' | 'web' | 'game' | 'docs';
type Category = 'app' | 'game' | 'tool' | 'service';

interface DownloadAsset {
  platform: Platform;
  fileName: string;
  href: string;        // GitHub Releases latest URL
  sizeBytes?: number;
  sha256?: string;
}

type DemoVideo =
  | { kind: 'file'; src: string; poster?: string }  // /projects/demos/{slug}.webm|mp4 (짧은 영상, 10MB 이하 권장)
  | { kind: 'youtube'; url: string };               // 긴 설명 영상

interface Project {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  platforms: Platform[];
  cover?: string;          // /projects/covers/{slug}.webp
  demo?: DemoVideo;        // 프로젝트 설명 영상
  primary: { kind: ActionKind; label: string; href: string };
  downloads?: DownloadAsset[];
  detailHref?: string;     // 외부 문서(Notion 등)를 쓸 때
  install?: string[];      // 상세 화면 설치 방법
  requirements?: string[]; // 상세 화면 시스템 요구사항
  version?: string;
  updatedAt: string;       // ISO 날짜
  changelog?: { version: string; date: string; notes: string[] }[];
  status?: 'new' | 'updated' | 'temporary' | 'deprecated';
  featured?: boolean;      // bento 큰 카드
  order: number;
  hidden?: boolean;
}
```

- 정렬: order 오름차순, 같으면 updatedAt 내림차순. hidden이면 렌더링하지 않음
- 설치 파일은 저장소에 커밋하지 않는다. `https://github.com/{user}/{repo}/releases/latest/download/{file}` 형태로 연결
- 프로젝트 배열은 빈 상태로 시작한다. 파일 안에 주석으로 추가 예시 템플릿을 둔다
- 프로젝트가 0개면 빈 상태 화면을 보여 주고, 필터 칩·타임라인은 숨긴다

## 7. MCP 구성
프로젝트 루트의 `.mcp.json`:

```json
{
  "mcpServers": {
    "figma": { "type": "http", "url": "https://mcp.figma.com/mcp" },
    "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] },
    "magicui": { "command": "npx", "args": ["-y", "@magicuidesign/mcp@latest"] },
    "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] },
    "chrome-devtools": { "command": "npx", "args": ["-y", "chrome-devtools-mcp@latest"] }
  }
}
```

연결 상태는 Claude Code에서 `/mcp`로 확인한다.

| MCP | 용도 | 사용 시점 |
|---|---|---|
| Figma | 시안의 컴포넌트, 변수, 레이아웃 읽기 | Figma 시안이 있을 때. 프레임 URL을 받아 토큰과 레이아웃에 반영 |
| shadcn | 컴포넌트 검색과 설치 | Dialog, Drawer, Command, Toast 추가 시. props를 추측하지 말고 MCP로 확인 |
| Magic UI | 애니메이션과 배경 효과 | 히어로와 bento에만 제한적으로 사용 (남발 금지) |
| Playwright | 반응형과 상호작용 검수 | 각 Phase 끝에 360/768/1440px 확인 |
| Chrome DevTools | 성능 trace, Core Web Vitals | Phase 5 배포 전 |

## 8. 작업 Phase
각 Phase가 끝나면 검수 결과를 보고하고 사용자 확인을 기다린다.

- **Phase 1. 기반**: create-next-app, Tailwind, shadcn init, 디자인 토큰, 테마 토글, 폰트, 레이아웃(상단 바/푸터), projects.ts 타입과 샘플 데이터
- **Phase 2. 목록**: 히어로(마스코트는 일단 placeholder), 계절 파티클, 빈 상태 화면, 업데이트 타임라인, 필터 칩, bento 카드 그리드(데모 영상 미리보기), stagger 등장
- **Phase 3. 상세와 전환**: /projects/[slug] 정적 생성, 데모 영상 플레이어, intercepting route 모달, 모바일 바텀시트, shared element 전환, 커맨드 팔레트
- **Phase 4. 다운로드 UX**: 다운로드 토스트, Windows 경고 안내 페이지 (나머지는 §5-3에 따라 제외)
- **Phase 5. 마감**: 오리지널 마스코트 인터랙션, 메타데이터/OG 이미지/favicon, README(프로젝트 추가 체크리스트), Vercel 배포

## 9. 완료 기준 (Definition of Done)
- `pnpm build`, `pnpm lint`, `tsc --noEmit` 통과
- Playwright: 360/768/1440px 스크린샷에서 레이아웃이 깨지지 않음. 키보드만으로 모든 기능에 접근 가능
- Chrome DevTools 모바일 trace: LCP 2.5s 이하, CLS 0.1 이하, INP 200ms 이하
- 이미지, 텍스트, SVG에 기존 IP 요소가 없음 (§2)
- reduced-motion 환경에서 모든 애니메이션이 꺼지거나 최소화됨

## 10. 코딩 규칙
- TypeScript strict, any 금지, 컴포넌트 props 타입 명시
- 서버 컴포넌트가 기본. 인터랙션이 필요한 부분만 'use client'
- 브라우저 API(localStorage, navigator, matchMedia)는 클라이언트에서만 쓰고, hydration mismatch가 나지 않게 처리
- 의존성 추가 시 이유를 한 줄로 보고
- 커밋은 Conventional Commits (feat:, fix:, chore: ...)

## 11. 진행 로그
| 날짜 | Phase | 결과 | 다음 할 일 |
|---|---|---|---|
| 2026-12-18 | Phase 1 | 완료. Next.js 16.5.3 + Tailwind v4 + shadcn(radix-nova) 초기화, 디자인 토큰(색/간격/radius/모션), data-theme 테마 토글(system/light/dark, 깜빡임 방지 인라인 스크립트), Pretendard Variable, 상단 바/푸터, projects.ts 타입+샘플 3개, vercel.json(framework: nextjs), .mcp.json. typecheck/lint/build 통과, 360/768/1440px 가로 넘침 없음, 터치 타깃 44px, 키보드 탭 순서 확인 | Phase 2: 히어로, 업데이트 타임라인, 필터 칩, bento 그리드, stagger (motion 설치) |
| 2026-12-18 | Phase 2 | 완료. 계절 파티클(벚꽃/비/낙엽/눈, 제목 위에 쌓임, 치우기 버튼, 계절 선택 메뉴), 히어로+마스코트 placeholder, 업데이트 타임라인(지난 방문 이후 점), 필터 칩(layoutId), bento 그리드(큰 카드 2×2), 데모 영상 미리보기(데스크톱 hover/모바일 화면 진입), stagger 등장. 프로젝트 0개면 빈 상태. 개발 전용 `/dev/preview`(가상 데이터, 프로덕션 404). 차이: 카드 제목은 섹션 h2 아래라 h3, 썸네일 blur placeholder 대신 bg-muted | Phase 3: /projects/[slug], 데모 영상 플레이어, 모달/바텀시트, shared element 전환, 커맨드 팔레트 || 2026-12-18 | Phase 3 | 완료. Mac 제거(타입·필터·샘플), /projects/[slug] 정적 생성(0개면 placeholder→404), 상세 화면(데모 플레이어: 파일 controls / YouTube는 클릭 시 youtube-nocookie 로드, 다운로드·해시 표시·설치 방법·요구사항·변경 이력), intercepting route 모달(데스크톱 Dialog, 768px 미만 vaul 바텀시트, 닫기·Esc·스와이프·뒤로가기 → router.back), React `<ViewTransition>` shared element(썸네일·제목, 모바일 시트는 morph 없음, reduced-motion 시 0s), ⌘K/Ctrl+K 커맨드 팔레트(상세 열기 + 바로 실행). 개발 모드에서는 상세·검색에 가상 프로젝트 포함. 알려진 점: 개발 서버에서 instant-navigation 경고(`instant = false`가 적용되지 않음, 개발 전용·빌드 무관), 없는 slug는 스트리밍 특성상 404 화면이지만 HTTP 200 + noindex | Phase 4: OS 감지, 인앱 브라우저 배너, PC에서 열기, 토스트, 해시 복사, 분석 이벤트 |
| 2026-12-18 | Phase 4 | 완료(범위 축소). sonner 토스트(사이트 테마를 따름, 상단 바 아래 가운데), 다운로드 클릭 시 "다운로드를 시작했어요" + "안내 보기", `/help/windows-warning` 안내 페이지, 상세 화면 다운로드 목록 아래 안내 링크, 커맨드 팔레트 다운로드에도 토스트. 문의 정보(인스타 @j_5eong2, 이메일 2개, GitHub) 반영 | Phase 5: 오리지널 마스코트 인터랙션, 메타데이터/OG 이미지, README |

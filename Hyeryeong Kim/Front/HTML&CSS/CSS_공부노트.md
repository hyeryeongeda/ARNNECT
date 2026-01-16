# CSS 심화 공부 노트

## 레이아웃 심화: Flex vs Grid
### 언제 Flex를 쓰나?
- 한 방향(가로 or 세로) 정렬/분배가 핵심일 때
- 내비게이션, 툴바, 버튼 그룹, 한 줄 카드 정렬

```css
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
````

### 언제 Grid를 쓰나?

* 행/열 **2차원 배치**가 핵심일 때
* 카드 리스트, 갤러리, 대시보드, 복잡한 레이아웃

#### “반응형 카드 그리드” 정석 패턴

```css
.grid-cards {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}
```

#### Grid 심화: minmax / auto-fit / auto-fill 개념

* `minmax(240px, 1fr)`: 최소 240px 확보, 남는 공간은 늘림
* `auto-fit`: “빈 칸을 접어서” 실제 카드가 공간을 더 먹게 함
* `auto-fill`: “빈 칸을 유지”하며 트랙을 채움 (레이아웃 목적에 따라 선택)

#### 비율 박스(이미지 카드) 만들기: aspect-ratio

```css
.card-media {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 16px;
}
.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

---

## 반응형 심화: 유동 설계(Fluid) + Container Query

### 1) clamp로 “유동 폰트/간격” 만들기

브레이크포인트보다 먼저 **유동 값을** 써보기.

```css
:root {
  --space-1: clamp(8px, 1vw, 12px);
  --space-2: clamp(12px, 1.6vw, 18px);
  --space-3: clamp(16px, 2vw, 24px);

  --text-sm: clamp(12px, 1.2vw, 14px);
  --text-md: clamp(14px, 1.4vw, 16px);
  --text-lg: clamp(18px, 2vw, 22px);
}

.container {
  padding: var(--space-3);
  font-size: var(--text-md);
}
```

### 2) Container Query: “컴포넌트 단위 반응형”

화면 전체(width) 기준이 아니라 **컴포넌트가 놓인 컨테이너 폭** 기준으로 스타일 변경.

```css
.card-list {
  container-type: inline-size;
}

@container (min-width: 560px) {
  .card {
    display: grid;
    grid-template-columns: 180px 1fr;
    gap: 16px;
  }
}
```


### 3) 미디어쿼리의 “현대적 사용”

* 다크모드: `prefers-color-scheme`
* 모션 선호: `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) {
  * {
    scroll-behavior: auto !important;
    transition-duration: 0.001ms !important;
    animation-duration: 0.001ms !important;
  }
}
```

---

## CSS 설계(아키텍처)와 유지보수

### 1) Specificity(우선순위) 관리 규칙

**최고의 CSS는 “우선순위 싸움이 없는 CSS”**다.

* 금지: `.page .section .card .title {}` 같은 깊은 중첩
* 지향: 단일 클래스 중심 + 변형은 modifier로

#### :where()로 specificity 0 만들기(강력)

```css
:where(.btn) { padding: 10px 14px; }
:where(.btn--primary) { font-weight: 700; }
```

### 2) 네이밍 전략(팀 규칙으로 고정)

* BEM: `block__element--modifier`
* Utility: `mt-2`, `flex`, `gap-4` 등 (규칙 필요)
* CSS Modules: 컴포넌트 단위 격리(React/Vue에서 강력)

#### BEM 예시

```css
.card { }
.card__title { }
.card--featured { }
```

### 3) 레이어(@layer)로 스타일 우선순위 설계

큰 프로젝트에서 “내가 이겼다/졌다” 대신 **정해진 레이어 규칙**으로 운영.

```css
@layer reset, base, components, utilities;

@layer base {
  :root { --radius: 16px; }
}

@layer components {
  .card { border-radius: var(--radius); }
}

@layer utilities {
  .mt-2 { margin-top: 8px; }
}
```

### 4) 디자인 토큰(변수) 기반 테마 설계

컬러/폰트/간격/라운드/그림자를 토큰으로 통일하면,

* 다크모드
* 브랜드 테마
* 페이지별 분위기 전환
  이 쉬워진다.

```css
:root {
  --bg: #0b0c10;
  --fg: #eaf0ff;
  --muted: rgba(234,240,255,0.7);
  --card: rgba(255,255,255,0.06);
  --border: rgba(255,255,255,0.12);
  --shadow: 0 10px 30px rgba(0,0,0,0.35);
}

[data-theme="light"] {
  --bg: #ffffff;
  --fg: #111827;
  --muted: rgba(17,24,39,0.7);
  --card: rgba(17,24,39,0.04);
  --border: rgba(17,24,39,0.12);
  --shadow: 0 10px 30px rgba(0,0,0,0.12);
}

body {
  background: var(--bg);
  color: var(--fg);
}
```

---

## 상태/인터랙션/접근성(A11y)

### 1) 버튼/링크 구분(HTML이지만 CSS에 영향 큼)

* 이동: `<a>`
* 동작(모달 열기, 좋아요 토글): `<button>`
* CSS로 클릭 가능하게 “만드는” 패턴은 지양(접근성/키보드)

### 2) focus-visible은 필수

마우스 클릭 때는 포커스 링 숨기고, 키보드 탐색일 때만 보여주기.

```css
:focus { outline: none; }

:focus-visible {
  outline: 2px solid rgba(120, 180, 255, 0.9);
  outline-offset: 3px;
  border-radius: 10px;
}
```

### 3) hover만 믿지 말기

모바일/터치 환경에서 hover는 깨진다.

* hover는 “추가 보너스”
* 기본 정보/기능은 항상 보여야 함

```css
.card:hover { transform: translateY(-2px); }
.card:active { transform: translateY(0); }
```

### 4) 스크롤 UX

* 모달 열렸을 때 배경 스크롤 막기(보통 JS 필요)
* overscroll(튕김) 제어

```css
.page {
  overscroll-behavior: none;
}
```

---

## 애니메이션 & 성능

### 1) 애니메이션은 transform/opacity 위주

* `top/left/width/height` 애니메이션은 비용이 크다(레이아웃 재계산 유발)
* 가능하면 `transform: translate/scale` 사용

```css
.modal {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
  transition: opacity 180ms ease, transform 180ms ease;
}
.modal.is-open {
  opacity: 1;
  transform: translateY(0) scale(1);
}
```

### 2) will-change는 “짧게, 필요한 곳만”

```css
.card:hover {
  will-change: transform;
  transform: translateY(-4px);
}
```

> 남발하면 오히려 메모리/성능이 나빠질 수 있음



---

## 스태킹/포지셔닝(z-index) 지옥 탈출

### 1) z-index가 안 먹는 80% 이유: stacking context

다음 속성들이 **새 stacking context**를 만든다(대표):

* `position` + `z-index`
* `transform`
* `opacity < 1`
* `filter`
* `isolation: isolate`
* `will-change` 등

#### 자주 터지는 케이스

* 부모에 `transform`이 걸려있어 자식 z-index가 바깥으로 못 나감
* `overflow: hidden` 때문에 드롭다운/툴팁이 잘림

### 2) 실전 해결 패턴

* 오버레이(모달/드롭다운)는 가능한 **최상단 레이어**에 렌더링(Portal 같은 방식)
* 레이어 토큰을 정해두기

```css
:root {
  --z-dropdown: 50;
  --z-sticky: 80;
  --z-modal: 100;
  --z-toast: 120;
}

.dropdown { z-index: var(--z-dropdown); }
.modal { z-index: var(--z-modal); }
```

---

## 현대 CSS 기능: :has / :where / @layer 등

### 1) :has() (조건부 스타일링)

부모가 자식을 “가지고 있으면” 스타일을 적용 가능.

```css
.card:has(.badge) {
  border: 1px solid rgba(255, 255, 255, 0.25);
}
```

### 2) :where() (specificity 0)

 “기본 컴포넌트 스타일”에 특히 유용.

### 3) @layer (레이어링)

프로젝트 커질수록 가치 폭발.

### 4) 논리 속성(Logical Properties)

다국어/RTL까지 고려하면 강력

```css
.box {
  padding-inline: 16px;  /* left/right 대신 inline */
  padding-block: 12px;   /* top/bottom 대신 block */
}
```

---

## 디버깅 실전: DevTools로 5분 컷

### 1) “적용된 스타일” vs “무시된 스타일” 확인

* devtools에서 취소선(~~) 표시 = 우선순위에 졌거나(또는 오타)

### 2) Layout 패널 활용

* Grid/Flex 오버레이 켜서 “어디가 틀어졌는지” 바로 보기

### 3) 요소가 안 보이는 문제 TOP 6

1. `display: none`
2. `visibility: hidden`
3. `opacity: 0`
4. `z-index`/stacking context 문제
5. `overflow: hidden`에 잘림
6. `position` 기준점(부모에 `position: relative` 누락)

### 4) 의도치 않은 스크롤 생김(가로 스크롤)

* 대개 `width: 100vw` + 스크롤바 폭
* 또는 absolute 요소가 밖으로 튀어나감

해결 가이드:

* `100%` 우선 사용, 정말 필요할 때만 `100vw`
* 튀어나가는 요소는 `overflow-x: clip` 또는 레이아웃 재검토

---

## 유용할 패턴 모음

### 1) 가운데 정렬의 정석

```css
.center {
  display: grid;
  place-items: center;
  min-height: 100vh;
}
```

### 2) “긴 텍스트 말줄임”

```css
.ellipsis-1 {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ellipsis-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

### 3) 스크롤 스냅(갤러리/캐러셀 느낌)

```css
.snap {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  gap: 16px;
  padding: 16px;
}
.snap > * {
  scroll-snap-align: start;
  flex: 0 0 80%;
}
```

### 4) 글래스(Glassmorphism) 카드(다크 갤러리에 자주 씀)

```css
.glass {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow);
}
```

---

## 체크리스트

### 레이아웃

* [ ] Flex/Grid 선택 기준이 명확한가?
* [ ] Grid에서 `auto-fit + minmax` 패턴을 이해하고 쓰는가?
* [ ] `gap`을 적극적으로 쓰는가?(margin 땜질 줄이기)

### 반응형

* [ ] clamp로 폰트/간격 유동화를 적용했는가?
* [ ] 컨테이너 쿼리를 고려했는가?
* [ ] 모바일에서 hover 의존 UI가 없는가?

### 아키텍처

* [ ] 클래스 중첩이 깊지 않은가?
* [ ] 레이어(@layer) 또는 규칙(BEM/Modules)이 있는가?
* [ ] 디자인 토큰(CSS 변수)로 색/간격/라운드가 통일됐는가?

### 접근성/UX

* [ ] `:focus-visible`이 적용되어 있는가?
* [ ] 모션 줄이기 옵션(`prefers-reduced-motion`)을 고려했는가?
* [ ] 버튼/링크 역할이 올바른가?

### 성능

* [ ] 애니메이션이 transform/opacity 중심인가?
* [ ] will-change를 남발하지 않았는가?
* [ ] 이미지 `object-fit`, 비율 고정으로 레이아웃 시프트를 줄였는가?

---



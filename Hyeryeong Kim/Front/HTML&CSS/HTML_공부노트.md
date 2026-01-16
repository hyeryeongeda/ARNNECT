# HTML 심화 공부 노트

## 시맨틱(semantic) 구조 설계
### 1) 시맨틱 태그를 “의미”대로 쓰기
- `div`는 최후. 우선 의미 있는 태그부터 고려.
- “이 콘텐츠가 무엇인지”를 태그가 설명해주는 것이 목표.

#### 자주 쓰는 시맨틱 태그 요약
- `header`: 페이지/섹션의 머리말(로고, 타이틀 등)
- `nav`: 주요 탐색(메인 메뉴)
- `main`: 페이지의 핵심 콘텐츠(페이지당 보통 1개)
- `section`: 주제 단위 구역(제목(헤딩)이 있으면 section 고려)
- `article`: 독립적으로 배포/공유 가능한 콘텐츠(글, 카드, 리뷰, 포스트)
- `aside`: 보조 정보(사이드바, 추천, 관련 링크)
- `footer`: 페이지/섹션의 바닥글(저작권, 링크 등)

> ✅ : **section은 헤딩(제목)과 함께** 쓰는 경우가 많다.

---

## Landmark(랜드마크)로 페이지 뼈대 만들기
랜드마크는 스크린리더 사용자에게 “이 영역은 네비/메인/푸터”라고 빠르게 점프할 수 있게 해준다.

### 1) 기본 페이지 골격 템플릿
```html
<body>
  <a href="#main" class="skip-link">본문 바로가기</a>

  <header>
    <nav aria-label="주요 메뉴">
      ...
    </nav>
  </header>

  <main id="main">
    <h1>페이지 대표 제목</h1>
    ...
  </main>

  <footer>
    ...
  </footer>
</body>
````

### 2) Skip Link(본문 바로가기)

키보드 사용자는 페이지 들어오면 메뉴를 전부 지나야 하는 경우가 많다.
skip link는 “바로 main으로 이동”을 제공한다.

```html
<a href="#main" class="skip-link">본문 바로가기</a>
```

---

## 접근성(A11y) 심화: 키보드/포커스/스크린리더

### 1) 키보드 접근성 기본 규칙

* 모든 기능은 **Tab**으로 접근 가능해야 한다.
* 클릭 가능한 것은 `div`가 아니라 **button/a** 여야 한다.

  * 이동: `<a href="...">`
  * 동작(토글/모달/좋아요): `<button type="button">`

✅ 올바른 예시

```html
<button type="button">좋아요</button>
<a href="/detail/1">상세보기</a>
```

❌ 나쁜 예시 (키보드/접근성 약함)

```html
<div onclick="...">좋아요</div>
```

### 2) 포커스(focus) 흐름

* 모달이 열리면: 포커스를 모달 내부로 이동
* 모달이 닫히면: 열었던 버튼으로 포커스를 되돌림
* Tab을 계속 누르면 모달 밖으로 빠져나가면 안 됨(포커스 트랩)

> CSS가 아니라 JS가 필요한 영역이지만, HTML 설계로 기반을 잡아야 한다.

### 3) 읽기 순서(스크린리더 관점)

* 시각적 순서(CSS)와 DOM 순서(HTML)가 어긋나면 이해가 어려워진다.
* 가능한 DOM 순서를 논리적으로 구성하고, CSS로만 뒤집는 건 신중히.

---

## ARIA는 “최후의 수단”

**1순위: 시맨틱 HTML**
**2순위: 올바른 native 요소(button, input, details 등)**
**3순위: ARIA**

ARIA를 쓰면 좋을 때:

* 드롭다운/아코디언/탭 같은 “커스텀 UI”에서 상태 전달이 필요할 때

### 1) 토글 버튼(드롭다운) 기본 패턴

```html
<button
  type="button"
  aria-expanded="false"
  aria-controls="menu"
>
  메뉴
</button>

<div id="menu" hidden>
  ...
</div>
```

* `aria-expanded`: 열림/닫힘 상태를 알려줌
* `aria-controls`: 어떤 요소를 제어하는지 연결

> JS로 열릴 때 `aria-expanded="true"`로 바꾸고 `hidden`도 토글

### 2) role 남발 금지

* `div role="button"`은 최후.
* 키보드, 클릭, 엔터/스페이스 처리까지 전부 직접 구현해야 함.
* 가능하면 **진짜 button**을 쓰자.

---

## 폼(Form) 심화: 실무 UX + 접근성

폼은 HTML 심화의 핵심이다. “보이기만 하는 폼”은 탈락.

### 1) label은 필수(placeholder는 대체 불가)

✅ 올바른 예시

```html
<label for="email">이메일</label>
<input id="email" name="email" type="email" autocomplete="email" required />
```

❌ 나쁜 예시

```html
<input placeholder="이메일" />
```

### 2) fieldset/legend로 그룹화

예: 주소, 결제, 개인정보 동의 같은 묶음

```html
<fieldset>
  <legend>배송지 정보</legend>

  <label for="addr1">주소</label>
  <input id="addr1" name="addr1" />

  <label for="addr2">상세주소</label>
  <input id="addr2" name="addr2" />
</fieldset>
```

### 3) 오류 메시지(에러) 접근성

* 에러 텍스트는 input과 연결되어야 한다.
* 스크린리더에게 “지금 에러가 생겼다”를 알려야 함.

```html
<label for="pw">비밀번호</label>
<input
  id="pw"
  name="pw"
  type="password"
  aria-describedby="pw-help pw-error"
  aria-invalid="true"
/>

<p id="pw-help">8자 이상, 특수문자 포함</p>
<p id="pw-error" role="alert">비밀번호 형식이 올바르지 않습니다.</p>
```

* `aria-invalid="true"`: 입력이 유효하지 않음을 표시
* `role="alert"`: 에러가 즉시 읽히게 함(상황에 따라 `aria-live`도 사용)

### 4) autocomplete/inputmode로 모바일 UX 올리기

```html
<input type="text" inputmode="numeric" autocomplete="one-time-code" />
<input type="tel" autocomplete="tel" />
```

---

## 이미지/미디어/아이콘(alt 전략)

### 1) alt는 “무조건 채우기”가 아님

* 정보 이미지(내용 전달): alt에 의미 전달
* 장식 이미지(분위기): `alt=""` (빈 값)

✅ 장식 이미지

```html
<img src="bg.png" alt="" />
```

✅ 정보 이미지

```html
<img src="poster.jpg" alt="영화 포스터: 인터스텔라" />
```

### 2) 아이콘만 있는 버튼은 이름이 필요

```html
<button type="button" aria-label="검색">
  <svg ...></svg>
</button>
```

---

## SEO 기본 + 실무 체크

SEO는 “HTML 구조”와 직결된다.

### 1) 헤딩 구조(H1~H3)는 문서 구조 그 자체

* H1: 페이지 대표 제목(보통 1개)
* 섹션 제목: H2
* 섹션 내부 소제목: H3

❌ 헤딩을 디자인용으로 건너뛰기 금지(H1→H3 바로 가기 등)

### 2) 중요한 콘텐츠는 “텍스트로 존재”해야 함

* 이미지 안에 텍스트로만 넣으면 검색/접근성 약함
* 가능하면 실제 텍스트로

### 3) 메타 태그(기본)

(프론트에서 세팅 가능한 범위)

```html
<title>페이지 제목</title>
<meta name="description" content="페이지 요약 설명" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

### 4) Open Graph(공유 최적화)

```html
<meta property="og:title" content="페이지 제목" />
<meta property="og:description" content="요약" />
<meta property="og:image" content="대표 이미지 URL" />
```

---

## 실전 컴포넌트 마크업 패턴

### 1) 카드 리스트(갤러리/리스트) 정석

```html
<ul class="card-list">
  <li>
    <article class="card">
      <a href="/items/1">
        <img src="..." alt="..." />
        <h2>작품 제목</h2>
      </a>
      <p>설명...</p>
    </article>
  </li>
</ul>
```

* 리스트는 `ul/li`
* 카드 하나는 `article`이 자연스러움
* 제목은 헤딩으로(검색/구조에 강함)

### 2) Breadcrumb(빵부스러기)

```html
<nav aria-label="breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/gallery">Gallery</a></li>
    <li aria-current="page">Detail</li>
  </ol>
</nav>
```

### 3) FAQ 아코디언: details/summary(네이티브 추천)

```html
<details>
  <summary>환불 규정은?</summary>
  <p>결제 후 7일 이내...</p>
</details>
```

---

## 디버깅/검증 방법

* 키보드만으로 사이트 사용해보기(Tab/Shift+Tab/Enter/Esc)
* Lighthouse(Chrome)에서 Accessibility/SEO 점수 확인
* 스크린리더(가능하면)로 구조 읽어보기
* DevTools: 요소 순서/헤딩 구조 확인

---

## HTML 작성시 체크리스트

### 시맨틱

* [ ] `main`이 페이지당 1개인가?
* [ ] `section`에 적절한 헤딩이 있는가?
* [ ] 카드/글은 `article`을 고려했는가?

### 접근성

* [ ] 클릭 요소가 `button`/`a`로 되어 있는가?
* [ ] 포커스 흐름이 자연스러운가?
* [ ] 아이콘 버튼에 `aria-label`이 있는가?
* [ ] 폼에 label이 연결되어 있는가?

### SEO

* [ ] H1이 1개이고, 헤딩 단계가 자연스러운가?
* [ ] 중요한 정보가 텍스트로 존재하는가?
* [ ] title/description이 적절한가?

---


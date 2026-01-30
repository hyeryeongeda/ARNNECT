# API 설계하면서

날짜: 2026년 1월 19일
다중 선택: rest

## 1. 설계 기준 요약

- **화면 기준 설계 ❌ / 도메인(비즈니스 책임) 기준 설계 ⭕**
- URI는 **리소스 중심**, 역할(사용자/예술인)은 **JWT + 권한**으로 구분
- Controller는 "누가 쓰느냐"가 아니라 **"무엇을 다루느냐"** 기준
- 검색/필터는 query parameter 사용
- 리소스 식별은 Path Variable 사용

---

## 2. 도메인 분리 기준

> 여기서 말하는 것은 기능이 아니라 도메인(domain) 이 맞음
> 

### 최종 도메인 분리

- 회원관리 (Member)
- 작품관리 (Artwork)
- 감상평관리 (Review)
- 댓글관리 (Comment)
- 팔로우관리 (Follow)
- 팬레터관리 (FanLetter)
- 티켓관리 (Ticket)
- 검색관리 (Search)
- AI/추천 (AI)

→ **Controller = 도메인 단위로 분리**

---

## 3. Controller 구조

```
member
 └─ MemberController        // 회원관리 (사용자/예술인 공통)

artist
 └─ ArtistController        // 예술인 전용 마이페이지, 포폴

artwork
 └─ ArtworkController       // 작품 CRUD, 작품 조회

review
 └─ ReviewControllerr 

comment
 └─ CommentControllerr

follow
 └─ FollowControllerr 

ticket
 └─ TicketController

fanletter
 └─ FanLetterController

search
 └─ SearchController

ai
 └─ AiController
```

---

## 4. 작품(Artwork) API 설계

### 작품 관리 (예술인 권한)

| 기능 | HTTP | URI | 로그인 |
| --- | --- | --- | --- |
| 작품 등록 | POST | /api/v1/artworks | O |
| 작품 수정 | PUT | /api/v1/artworks/{artworkId} | O |
| 작품 삭제 | DELETE | /api/v1/artworks/{artworkId} | O |

### 작품 조회 (공개)

| 기능 | HTTP | URI | 로그인 |
| --- | --- | --- | --- |
| 작품 검색 | GET | /api/v1/artworks | X |
| 작품 상세 조회 | GET | /api/v1/artworks/{artworkId} | X |

---

## ~~5. 작가 포트폴리오 설계~~

### ✅ 채택한 방식

```
GET /api/v1/artists/{artistId}/artworks
```

### 이유

- 의미 명확: "이 작가의 작품들"
- 작품 단건(`/artworks/{id}`)과 충돌 없음
- REST 관계 표현에 가장 적합

### ❌ 배제한 방식

- /artworks/{artistId}
- /artworks/artist/{artistId}

→ 작품 ID와 의미 충돌 / 역할 불명확

Path variable → query parameter로 변경

---

## 6. 사용자 / 예술인 분리 전략

### 테이블

- 사용자 테이블 분리
- 예술인 테이블 분리

### API

- 회원가입: **완전 분리**
- 로그인/수정/탈퇴: API는 분리 가능, 내부 로직에서 역할 분기

### JWT

- JWT Claims에 `role` 포함 권장
    - USER / ARTIST
- 인증 필터에서 역할 판별 후 접근 제어

---
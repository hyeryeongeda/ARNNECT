# 22일 학습

날짜: 2026년 1월 22일

# **ERD 피드백 반영**

- member_id를 내부적으로 사용하기(외래키)
- 팬레터 등 artist_id 대신 member_id로 통일
- 변경될 수 있으면 table 관리(분야/장르) 없으면 Enum
- 좋아요 updated_at 추가하고 현재 상태 칼럼 추가(hard delete XXXXX)
- deleted_at 명시적으로 사용하기
- 감상평- artist_id 제거!
    - 작품id로 충분히 찾을 수 있고 오류의 여지가 있음
- 팔로우 테이블 네이밍 변경하기 (헷갈릴거같음)
- 한글 네이밍, 타입(길이), null 여부 꼭 추가하기

# API 수정사항

## 1) 프로필(마이페이지/공개 프로필) 핵심: “조회 API” 부재

### 1-1. 프로필 조회 API가 명세에 없음

<aside>

**프로필 정보 조회**

현) 닉네임 조회 → 프로필 조회로 변경

{

프로필 이미지, 닉네임, 팔로워 수, 팔로잉 수, 팔로우 중인지 여부(Y/N)

+ (, 분야, 장르, 뱃지, 예술인 소개글) 

}

**회원 정보 조회 추가**

GET /api/v1/member/my

**사용자 예술인 table 통합으로 api도 통합함**

</aside>

<aside>

**통합 전**

| 예술인 회원가입 | POST | /artists/signup |
| --- | --- | --- |
| 이메일 검증 | POST | /artists/email/verify |
| 로그인 | POST | /artists/login |
| 회원정보 수정 | PUT | /artists/my |
| 회원 탈퇴 | DELETE | /artists/my |
| 사용자 회원가입 | POST | /users/signup |
| 이메일 검증 | POST | /users/email/verify |
| 로그인 | POST | /users/login |
| 회원 정보 수정 | PUT | /users/my |
| 회원 탈퇴 | DELETE | /users/my |
| 내 정보 조회 | GET | /user/my |
| ~~닉네임 조회~~ | ~~GET~~ | ~~/nickname~~ |

**통합 후**

| 예술인 회원가입 | POST | /artists/signup |
| --- | --- | --- |
| 예술인 회원정보 수정 | PUT | /artists/edit |
| 사용자 회원가입 | POST | /users/signup |
| 사용자 회원정보 수정 | PUT | /users/edit |
| 이메일 검증 | POST | /email/verify |
| 로그인 | POST | /login |
| 내 정보 조회 | GET | /my |
| 프로필조회 | GET | /{memberUuid} |
| 회원 탈퇴 | DELETE |  |
</aside>

---

## 2) Follow API 혼재(토글/목록) 정리

### 2-1. 팔로우 토글 엔드포인트가 3개 버전으로 섞여 있음

### 2-2. “팔로워/팔로잉 수”는 어디서 받나

<aside>

1. 팔로우 토글 API 하나로 통합 및 파라미터 제거 `/api/v1/follow/{memberUuid}`
2. 팔로우 토글 API 응답값으로 팔로우 여부, 팔로워 수 제공
3. 프로필 조회 시 팔로우 수, 여부 함께 응답
</aside>

---

## 3) QnA(팬레터) API의 PUT 충돌/역할 분기

### 3-1. 같은 URI/메서드가 서로 다른 의미로 중복

| 사용자 | 팬레터 작성 | POST |  |
| --- | --- | --- | --- |
|  | 팬레터 수정 | PUT | /{fanletterId} |
|  | 팬레터 삭제 | DELETE | /{fanletterId} |
| 예술인 | 답장 등록 | POST | /{fanletterId}/answer |
|  | 답장 수정 | PUT | /{fanletterId}/answer |
|  | 답장 삭제 | DELETE | /{fanletterId}/answer |
| - | 작가의 팬레터 전체 조회 | GET | /all?artist={memberUuid} |

---

## 4) 작품/리뷰/댓글: ID 타입 & 필드명 표준화

### 4-1. ID 타입 불일치

- `artworkId(int)` 로 통합

### 4-2. 작품 수정 필드명 불일치

- `title` 로 통합

---

## 5) Feed(메인 피드) / 좋아요 수: URI 누락 2건

### 5-1. 비회원/전체 피드 최신순 URI가 없음

- `/api/v1/artworks/feed` 추가
- 화면에 어떻게 나올지에 따라서 커서/페이징 정해야할듯

### 5-2. 좋아요 수 조회 URI 누락

- 작품 조회시 함께 보냄

---

## 6) Ticket(콜렉트북): snake_case 혼재 및 QR 응답 형태

### 6-1. ticket 수정이 snake_case로 섞여 있음

- `camelCase` 통일

### 6-2. QR 코드 생성 응답이 배열로 표기됨

```java
{
  "httpStatus": "OK",
  "isSuccess": true,
  "code": 200,
  "data": {
      "qrcode" : "string" //단일로 변경
   }
}
```

---

## 7) Auth/Role: FE 라우팅/권한과 맞물리는 부분

### 7-1. 토큰만 있고 refresh 정책이 없음

| 토큰 | 만료시간 | 저장 위치 | 특징 |
| --- | --- | --- | --- |
| **Access Token** | 15분 | HttpOnly Cookie 또는 메모리 | 짧게 → 탈취 위험 ↓ |
| **Refresh Token** | 7일 | **별도 HttpOnly Cookie** (`refresh_jwt`) | 매 사용 시 **새 토큰 발급 + 기존 무효** (Rotation)  |

### 7-2. Role 값 표준

- 백에서 ENUM은 대문자
- **api로는 소문자 ("general" | "artist”) 사용**

---

## 8) 프로필 탭(피드/콜렉트북)에서 “무엇을 보여줄지” 확정

### 8-1. 유저 프로필의 “유저 피드” 정의

- 내가 쓴 감상평 목록 조회 `/api/v1/reviews/my`

---
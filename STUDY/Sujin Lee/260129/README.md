# 29일

**요약 : Object로 받아서 타입을 먼저 확인하자**

## 1️⃣ MySQL에서 COUNT()의 타입 (공식 문서)

### MySQL Reference Manual

> COUNT() returns a BIGINT value
> 

즉,

```sql
SELECTCOUNT(*)FROM follow;
```

➡️ 반환 타입: **BIGINT (signed, 8 bytes)**

➡️ Java/JPA 관점: `Long` / `BigInteger`

그래서

- `followers`
- `followings`

은 **무조건 BIGINT 계열**입니다.

---

## 2️⃣ EXISTS의 원래 의미 vs 실제 타입

### 논리적 의미

```sql
EXISTS (subquery)
```

- SQL 표준에서는 **BOOLEAN 표현식**

### ❗ MySQL의 현실 (공식 문서)

MySQL에는 **BOOLEAN 타입이 없습니다.**

> BOOLEAN is a synonym for TINYINT(1)
> 

즉,

```sql
EXISTS (...)  →0 또는1
```

기본 타입:

```
TINYINT(1)
```

---

## 3️⃣ 문제의 핵심: “같은 SELECT 안에서 타입 추론”

MySQL은 **SELECT 절 전체를 한 번에 타입 추론**합니다.

이때 중요한 규칙이 있습니다.

---

## 4️⃣ MySQL 표현식 타입 승격 규칙 (공식 개념)

### MySQL Expression Evaluation Rules 요약

- 하나의 SELECT 절에 **서로 다른 숫자 타입**이 있으면
- MySQL은 **더 넓은 타입으로 승격(promote)** 합니다

### 숫자 타입 우선순위 (간략화)

```
TINYINT
→INT
→BIGINT
→DECIMAL
→DOUBLE
```

---

## 5️⃣ 지금 쿼리에서 실제로 일어난 일

### 같은 SELECT에 존재

```sql
v.followers-- BIGINT (COUNT)
v.followings-- BIGINT (COUNT)
EXISTS (...)-- TINYINT(1)
```

### MySQL의 판단

> “이 SELECT 결과는 BIGINT가 이미 있으니
> 
> 
> 숫자 표현식들은 BIGINT로 맞춘다”
> 

➡️ `EXISTS (...)` **자동 BIGINT 승격**

결과적으로:

| 컬럼 | 논리 의미 | 실제 반환 타입 |
| --- | --- | --- |
| followers | count | BIGINT |
| followings | count | BIGINT |
| is_follow | boolean | **BIGINT (0 / 1)** |

---

## 6️⃣ Hibernate / JPA에서 왜 터졌나

### Hibernate Native Query 동작

- JDBC ResultSet 타입 **그대로 사용**
- 자동 형변환 ❌
- DTO 생성자에 **정확히 일치하는 타입만 허용**

즉,

```java
Integer isFollowing;// ❌
```

vs 실제 값

```
BIGINT
```

➡️ `argument type mismatch`

---

## 7️⃣ 왜 followers / followings 없으면 됐나

- COUNT(BIGINT)가 없으면
- EXISTS는 `TINYINT(1)` 유지
- `Integer`로 매핑 가능

👉 **COUNT가 EXISTS 타입까지 끌어올린 것**

---

## 8️⃣ 정리 (공식 문서 기반 결론)

- `COUNT()` → **항상 BIGINT**
- MySQL은 SELECT 내 **표현식 타입을 통합**
- 더 큰 타입(BIGINT)이 있으면 **다 같이 승격**
- EXISTS도 **BIGINT(0/1)** 로 반환
- Hibernate Native Query는 **자동 변환 안 함**

---

## 1. **RestTemplate / WebClient / RestClient**

| **구분** | **RestTemplate** | **WebClient** | **RestClient** |
| --- | --- | --- | --- |
| **등장 시점** | Spring 3.0 (2009년) | Spring 5.0 (2017년) | Spring 6.1 (2023년) |
| **프로그래밍 모델** | 명령형, 템플릿 방식 | 리액티브, 함수형(Fluent) | 명령형, 함수형(Fluent) |
| **동작 방식** | **동기 (Blocking)** | **비동기/동기 (Non-blocking)** | **동기 (Blocking)** |
| **의존성** | `spring-boot-starter-web` | `spring-boot-starter-webflux` | `spring-boot-starter-web` |
| **API 스타일** | 메소드 오버로딩 위주 | 체이닝(Fluent API) 스타일 | 체이닝(Fluent API) 스타일 |

## 2. 각 클라이언트별 특징 및 장단점

### ① RestTemplate

Spring에서 가장 오랫동안 사용된 동기식 HTTP 클라이언트입니다.

- **장점:**
    - 오랜 역사만큼 안정적이며, 수많은 레거시 코드와 참고 자료가 존재합니다.
    - 단순한 요청을 보낼 때 직관적입니다.
- **단점:**
    - **과도한 오버로딩:** 기능을 확장할수록 메소드 파라미터가 너무 많아져 API 사용이 복잡해졌습니다.
    - **유지보수 모드:** 스프링 공식 문서에서는 더 이상 새로운 기능을 추가하지 않는 **Maintenance Mode**임을 명시하고 있습니다. (Deprecated X)
    - 동기/블로킹 방식이므로 대규모 트래픽에서 스레드 효율이 떨어질 수 있습니다.

### ② WebClient (리액티브 표준)

Spring WebFlux와 함께 도입된 비동기, 논블로킹 HTTP 클라이언트입니다.

- **장점:**
    - **고성능:** 적은 스레드로 많은 수의 동시 요청을 효율적으로 처리합니다.
    - **현대적인 API:** Fluent API를 사용하여 코드가 가독성 있고 유연합니다.
    - 비동기와 동기(blocking) 호출을 모두 지원합니다.
- **단점:**
    - **높은 학습 곡선:** 리액티브 스트림(Mono, Flux)에 대한 이해가 필수적입니다.
    - 단순히 동기식 호출만 필요한 서블릿 기반 프로젝트(MVC)에서도 `webflux` 의존성을 추가해야 하는 부담이 있습니다.

### ③ RestClient

Spring 6.1에서 도입된 최신 동기식 HTTP 클라이언트입니다.

- **장점:**
    - **최고의 사용성:** `RestTemplate`의 인프라(메시지 컨버터, 인터셉터 등)를 그대로 사용하면서, `WebClient`의 현대적인 API 스타일(Fluent)을 제공합니다.
    - `webflux` 의존성 없이도 세련된 코드를 작성할 수 있습니다.
    - 공식 문서에서 `RestTemplate`의 실질적인 대체제로 권장됩니다.
- **단점:**
    - 비동기/논블로킹 환경(WebFlux)에는 적합하지 않습니다. (동기 전용)

---

## 3. 어떤 환경에서 무엇을 써야 할까?

1. **Spring Boot 3.2 버전 이상 + MVC 환경 (동기 방식):**
    - **권장: RestClient**
    - 이유: `RestTemplate`보다 사용하기 편리하고 현대적이며, `WebClient`처럼 불필요한 리액티브 의존성을 가져올 필요가 없습니다.
2. **WebFlux 환경 또는 대규모 동시성 처리가 필요한 경우:**
    - **권장: WebClient**
    - 이유: 논블로킹 I/O를 통한 시스템 자원 효율화가 필수적인 환경입니다.
3. **이미 RestTemplate을 활발히 사용 중인 레거시 프로젝트:**
    - **유지:** 당장 교체할 필요는 없지만, 새로운 기능을 개발한다면 `RestClient`로 점진적인 전환을 고려하는 것이 좋습니다. (`RestClient.create(restTemplate)`를 통해 설정 공유 가능)

---
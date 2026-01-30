# 27일

```jsx
com.example.project
 ├── auth
 │   ├── controller
 │   │   └── AuthController
 │   ├── service
 │   │   └── AuthService
 │   ├── jwt
 │   │   ├── JwtTokenProvider
 │   │   ├── JwtAuthenticationFilter
 │   │   └── JwtExceptionHandler
 │   └── dto
 │       ├── LoginRequest
 │       └── LoginResponse
 │
 ├── security
 │   ├── SecurityConfig
 │   ├── CustomUserDetails
 │   └── CustomUserDetailsService
 │
 ├── user
 │   ├── domain
 │   │   ├── User
 │   │   └── UserRole
 │   └── repository
 │       └── UserRepository
 │
 ├── common
 │   ├── exception
 │   │   ├── ErrorCode
 │   │   └── ApiException
 │   └── response
 │       └── ApiResponse
 │
 └── ProjectApplication
```

## 1. `HttpOnly Cookie (Read-only)` 의미

### 정확한 의미

- **Read-only = 자바스크립트 접근 불가**
- 서버만 읽고/설정 가능

👉 **XSS로 토큰 탈취 방지 목적**

### 저장 대상

- ✅ **Refresh Token**
- ❌ Access Token (권장하지 않음)

---

## 2. 왜 Access Token을 쿠키에 안 두는가

### Access Token 특징

- 수명 짧음
- 요청마다 사용
- 헤더 기반이 자연스러움

### 쿠키에 둘 경우 문제

- CSRF 대응 필요
- SameSite 정책 신경 써야 함
- API 서버 구조 복잡해짐

👉 **Access Token = Authorization Header**

👉 **Refresh Token = HttpOnly Cookie**

이게 실무 표준에 가깝습니다.

---

## 3. Refresh Token을 Redis에 저장하는 이유 (아주 좋음)

### Redis 저장 목적

- **서버에서 Refresh Token 통제**
- 강제 로그아웃
- 토큰 재사용 방지
- 탈취 시 즉시 폐기 가능

### 저장 구조 개념

- Key: 사용자 식별자 or Refresh Token ID
- Value: Refresh Token
- TTL: Refresh Token 만료 시간과 동일

👉 DB보다 Redis가 맞는 선택

---

## 4. 전체 인증 흐름 (정리)

### 로그인

1. 사용자 인증 성공
2. Access Token 생성 → **응답 바디**
3. Refresh Token 생성
4. Refresh Token
    - Redis 저장
    - HttpOnly Cookie로 내려줌

---

### API 요청

- Access Token → Authorization Header
- 서버 → JWT 검증 → SecurityContext 설정

---

### Access Token 만료

1. 클라이언트가 재발급 요청
2. 쿠키의 Refresh Token 전송
3. 서버:
    - Redis 조회
    - 유효성 검증
4. 새 Access Token 발급
5. (선택) Refresh Token 재발급

---

## 5. Security 설정 시 주의 포인트

- Stateless 유지 (세션 ❌)
- CSRF:
    - **쿠키 쓰지만 JWT 기반이면 보통 비활성화**
    - 단, Refresh API만 별도 고려 가능
- Cookie 옵션 필수
    - HttpOnly = true
    - Secure = true (HTTPS)
    - SameSite = Lax or None (환경에 따라)

---

## 핵심 요약

- HttpOnly Cookie에 **Refresh Token 저장** → 👍
- Redis에 Refresh Token 저장 → 👍👍
- Access Token은 Header로 → 필수
- Stateless 구조 유지 가능 → 문제 없음

---

# 공통 예외 처리 설계 정리 (Spring Boot)

## 1. 패키지 구조

```
common/
 ├── exception/
 │   ├── ErrorCode.java
 │   ├── BusinessException.java
 │   └── GlobalExceptionHandler.java
 └── response/
     └── ApiResponse.java

```

- 공통 관심사 분리
- 전 도메인에서 재사용 가능

---

## 2. ErrorCode (오류 코드)

### 역할

- 에러의 **단일 기준(Single Source of Truth)**
- HTTP 상태 / 코드 / 메시지를 1:1로 관리

### 예시

```java
import org.springframework.http.HttpStatus;

public enum ErrorCode {

    // COMMON
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "COMMON_001", "잘못된 요청입니다."),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "COMMON_002", "서버 오류가 발생했습니다."),

    // AUTH
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "AUTH_001", "인증에 실패했습니다."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "AUTH_002", "접근 권한이 없습니다."),

    // VALIDATION
    INVALID_PARAMETER(HttpStatus.BAD_REQUEST, "VALID_001", "요청 값이 올바르지 않습니다.");

    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    ErrorCode(HttpStatus httpStatus, String code, String message) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }

    public String getCode() {
        return code;
    }

    public String getMessage() {
        return message;
    }
}

```

### 규칙

- ❌ 문자열 메시지 직접 작성 금지
- ✅ 항상 `ErrorCode` 통해서만 전달

---

## 3. BusinessException (공통 비즈니스 예외)

### 역할

- **비즈니스 규칙 위반**을 표현하는 최상위 예외

```java
import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {

    private final ErrorCode errorCode;

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

}

```

### 확장 예시

```java
publicclassAuthExceptionextendsBusinessException {
publicAuthException(ErrorCode errorCode) {
super(errorCode);
    }
}

```

---

## 4. GlobalExceptionHandler (글로벌 예외 처리)

```java
import com.ssafy.arnnect.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusinessException(
            BusinessException e
    ) {
        ErrorCode errorCode = e.getErrorCode();
        log.warn("BusinessException caught: {}", e.getErrorCode());
        return ResponseEntity
                .status(errorCode.getHttpStatus())
                .body(ApiResponse.fail(errorCode));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(Exception e) {
        log.warn("Exception caught");
        return ResponseEntity
                .status(ErrorCode.INTERNAL_SERVER_ERROR.getHttpStatus())
                .body(ApiResponse.fail(ErrorCode.INTERNAL_SERVER_ERROR));
    }
}

```

### 의미

- `BusinessException` → **예측 가능한 실패**
- `Exception` → **예측 불가능한 시스템 오류 (디폴트)**

---

## 5. ApiResponse (공통 응답)

```java
import com.ssafy.arnnect.common.exception.ErrorCode;
import lombok.Getter;

@Getter
public class ApiResponse<T> {

    private final boolean success;
    private final String code;
    private final String message;
    private final T data;

    private ApiResponse(boolean success, String code, String message, T data) {
        this.success = success;
        this.code = code;
        this.message = message;
        this.data = data;
    }

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, null, null, data);
    }

    public static <T> ApiResponse<T> fail(ErrorCode errorCode) {
        return new ApiResponse<>(
                false,
                errorCode.getCode(),
                errorCode.getMessage(),
                null
        );
    }
}

```

---

## 6. 사용 규칙

### 서비스 레이어

```java
if (member ==null) {
thrownewBusinessException(ErrorCode.INVALID_REQUEST);
}

```

- 실패는 **return ❌**
- 무조건 **Exception**

---

### 컨트롤러

```java
@PostMapping("/members")
public ResponseEntity<Void>createMember(
@RequestBody CreateMemberRequest request
) {
    memberService.create(request);
return ResponseEntity.status(HttpStatus.CREATED).build();
}

```

- try-catch ❌
- 성공 응답만 return

---

## 7. 실행 흐름

### 정상

```
Controller → Service → 정상 종료
→ Controllerreturn
→200 /201

```

### 실패 (비즈니스)

```
Controller → Service
→ BusinessException
→ GlobalExceptionHandler
→ 4xx 응답

```

### 실패 (시스템)

```
Controller / Service
→Exception
→ GlobalExceptionHandler
→500 응답

```

---

## 8. 예외 분류 기준 (핵심)

### BusinessException

- 시스템 정상
- 도메인 규칙 위반
- 사용자 메시지 노출 가능
- HTTP 4xx

### Exception

- 시스템 오류
- 버그 / 환경 / 외부 요인
- 사용자에게 원인 노출 ❌
- HTTP 500

> “이 오류가 나와도 시스템이 정상 흐름인가?”
> 
> 
> YES → BusinessException
> 
> NO → Exception
>
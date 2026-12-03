package com.bear.studyboard.common.security.jwt;

import com.bear.studyboard.common.dto.ApiResponse;
import com.bear.studyboard.common.error.ErrorResponseDTO;
import com.bear.studyboard.common.security.userdetails.CustomUserDetails;
import com.bear.studyboard.member.entity.MemberRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/*
* JWT를 발급하고 검증하는 클래스
* */
@Slf4j
@Component
public class JwtTokenProvider {

    public static final String BEARER_PREFIX = "Bearer ";       // 베어리 프리픽스 (앞에 붙일 내용)
    private final long accessTokenExpiration;                   // 만료 기한
    private final SecretKey secretKey;                          // 시크릿 키
    private final long renewThreshold;                          // 갱신 유효기간

    private static final String LOGIN_AT = "loginAt";
    private final long maxSession;

    public JwtTokenProvider(@Value("${study-board.jwt.secret}") String secret,
                            @Value("${study-board.jwt.access-token-expiration}") long accessTokenExpiration,
                            @Value("${study-board.jwt.renew-threshold}") long renewThreshold,
                            @Value("${study-board.jwt.max-session}") long maxSession) {

        // yaml의 Base64 문자열 -> 바이트 -> HMAC-SHA 비밀키 객체
//        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessTokenExpiration = accessTokenExpiration;
        this.renewThreshold = renewThreshold;
        this.maxSession = maxSession;
    }

    // 절대만료 로직 -> createAccessToken 분해 => 갱신할 때 로그인 시각 새로 만들지 않음, 기존 토큰 값(클레임)을 그대로 복사
//    // 로그인용: 로그인 시각 = 지금
//    public String createAccessToken(Long memberId, String email, MemberRole role) {
//        long now = System.currentTimeMillis();
//        return buildToken(memberId, email, role, now, new Date(now), new Date(now + accessTokenExpiration));
//    }
//    // 로그인과 갱신이 함께 쓰는 생성 코드
//    private String buildToken(Long memberId, String email, MemberRole role,
//                              long loginAt, Date issuedAt, Date expireAt) {
//        return Jwts.builder()
//                .header().type("JWT").and()
//                .subject(String.valueOf(memberId))
//                .claim("role", "ROLE_" + role.name())
//                .claim("email", email)
//                .claim(LOGIN_AT, loginAt)
//                .issuedAt(issuedAt)
//                .expiration(expireAt)
//                .signWith(secretKey)
//                .compact();
//    }
//    public String renewToken(Claims claims) {
//        long now = System.currentTimeMillis();
//        // 아직 넉넉하면 갱신 안 함
//        if (claims.getExpiration().getTime() - now > renewThreshold) return null;
//        // 로그인한 지 max-session이 지났으면 갱신 안 함 (loginAt이 없는 예전 토큰도 포함)
//        Long loginAt = claims.get(LOGIN_AT, Long.class);
//        if (loginAt == null || now - loginAt >= maxSession) return null;
//        Long memberId = Long.valueOf(claims.getSubject());
//        MemberRole role = MemberRole.valueOf(claims.get("role", String.class).substring("ROLE_".length()));
//        Date newExpireAt = new Date(now + accessTokenExpiration);
//        String newToken = buildToken(memberId, claims.get("email", String.class), role,
//                loginAt, new Date(now), newExpireAt);   // loginAt은 기존 값 그대로
//        log.debug("토큰 갱신: memberId={}, 기존 만료={}, 새 만료={}",
//                memberId, claims.getExpiration(), newExpireAt);
//        return newToken;
//    }

    // 토큰 발급
    // payload는 누구나 디코딩해서 읽을 수 있어서 비밀번호 같은 민감한 값은 넣지 않는다.
    public String createAccessToken(Long memberId, String email, MemberRole role) {

        Date now = new Date();
        Date expireAt = new Date(now.getTime() + accessTokenExpiration);

        return Jwts.builder()
                .header().type("JWT").and()
                .subject(String.valueOf(memberId)) // 공개 클레임 sub : 토큰의 주인
                .claim("role", "ROLE_" + role.name())    // 비공개 클레임 권한(사용자 정의로 넣는 곳)
                .claim("email", email)   // 비공개 클레임 이메일
                .issuedAt(now)  // 공개클레임 : 발급 시간
                .expiration(expireAt)   // 공개클레임 : 만료 시각
                .signWith(secretKey)
                .compact();
    }

    // 토큰 검증 + PayLoad 꺼내기
    // 형식 -> 서명 -> 만료 순서로 확인
    // MalformedJwtException : 형식 깨짐
    // SignatureException : 서명 안맞음
    // ExpiredJwtException : 만료됨
    public Claims parseClaim(String token) throws JwtException {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build() // JWT 파서 만들기
                .parseSignedClaims(token) // 토큰 검증
                .getPayload(); // PayLoad에 담긴 Claim 들을 모아놓은 Claims 객체 반환
    }


    // "Barer xxx.yyy.zzzz" 형식의 문자열로 authentication에 담겨서 올 예정
// 토큰 부분만 꺼내는 메소드
    public String resolveToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            return null;
        }
        String token = authorizationHeader.substring(BEARER_PREFIX.length()).trim();
        return token.isEmpty() ? null : token;
    }

    public long getAccessTokenExpiration() {
        return accessTokenExpiration;
    }

    /**
     *토큰을 검증하고 클레임으로 CustomUserDetails로 만드는 메소드
     */
    public CustomUserDetails parseAccessToken(String token) throws JwtException{

        Claims claims = parseClaim(token);

        return new CustomUserDetails(
                Long.valueOf(claims.getSubject()),
                claims.get("email", String.class),
                claims.get("role", String.class)
        );
    }

    // parseClaim을 두번 호출하는 것이 아닌 파싱된 Claim 재사용해 토큰 갱신하기
    public String renewToken(Claims claims) throws JwtException {

        long remaining = claims.getExpiration().getTime() - System.currentTimeMillis();
        if (remaining > renewThreshold) return null;

        // 토큰 갱신하기
        String role = claims.get("role", String.class).substring("ROLE_".length());
        return createAccessToken(
                Long.valueOf(claims.getSubject()),
                claims.get("email", String.class),
                MemberRole.valueOf(role));
    }

    // Claim의 사용자 정보 담기 (email, role)
    public CustomUserDetails toUserDetails(Claims claims) {
        return new CustomUserDetails(
                Long.valueOf(claims.getSubject()),
                claims.get("email", String.class),
                claims.get("role", String.class)
        );
    }
}
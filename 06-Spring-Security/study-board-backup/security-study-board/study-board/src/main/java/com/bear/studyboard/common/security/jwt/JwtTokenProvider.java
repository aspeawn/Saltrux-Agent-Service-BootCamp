package com.bear.studyboard.common.security.jwt;

import com.bear.studyboard.member.entity.MemberRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/*
* JWT를 발급하고 검증하는 클래스
* */
@Component
public class JwtTokenProvider {

    public static final String BEARER_PREFIX = "Bearer ";       // 베어리 프리픽스 (앞에 붙일 내용)
    private final long accessTokenExpiration;                   // 만료 기한
    private final SecretKey secretKey;                          // 시크릿 키

    public JwtTokenProvider(@Value("${study-board.jwt.secret}") String secret,
                            @Value("${study-board.jwt.access-token-expiration}") long accessTokenExpiration) {

        // yaml의 Base64 문자열 -> 바이트 -> HMAC-SHA 비밀키 객체
//        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessTokenExpiration = accessTokenExpiration;
    }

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
}
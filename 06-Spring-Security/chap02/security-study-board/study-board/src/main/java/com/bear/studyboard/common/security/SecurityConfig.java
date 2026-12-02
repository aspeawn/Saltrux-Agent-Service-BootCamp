package com.bear.studyboard.common.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean   // 변환된 SecurityFilterChain 객체를 Spring Bean으로 등록

    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http.csrf(AbstractHttpConfigurer::disable)  // csrf 끄기

                // 요청 URL에 대한 접근 권한 설정
                // 모든 요청은 로그인한 사용자만 접근할 수 있음
                // TODO: JWT 인증 필터를 추가한 뒤 아래 permitAll() 대신 사용 (anyRequest()는 한 번만 설정 가능)
//                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // 브라우저 기본 로그인 화면, Basic 인증 팝업을 사용하지 않는다.
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }
}

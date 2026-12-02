package com.bear.studyboard.common.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean   // 변환된 SecurityFilterChain 객체를 Spring Bean으로 등록

    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http.csrf(AbstractHttpConfigurer::disable)  // csrf 끄기

                // 요청 URL에 대한 접근 권한 설정
                // 모든 요청은 로그인한 사용자만 접근할 수 있음
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // Spring Security가 제공하는 기본 로그인 폼 사용
                .formLogin((Customizer.withDefaults()));
        return http.build();
    }
}

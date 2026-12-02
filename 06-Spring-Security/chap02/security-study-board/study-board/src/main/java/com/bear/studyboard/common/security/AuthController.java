package com.bear.studyboard.common.security;

import com.bear.studyboard.common.dto.ApiResponse;
import com.bear.studyboard.common.error.BusinessException;
import com.bear.studyboard.common.error.ErrorCode;
import com.bear.studyboard.common.security.jwt.JwtTokenProvider;
import com.bear.studyboard.member.dto.LoginMemberRequestDTO;
import com.bear.studyboard.member.dto.LoginResponseDTO;
import com.bear.studyboard.member.dto.TokenInfoResponseDTO;
import com.bear.studyboard.member.service.MemberService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final MemberService memberService;
    private final JwtTokenProvider jwtTokenProvider;

    // 로그인 성공 시 Access Token 발급 (실패하면 MemberService에서 BusinessException 발생)
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponseDTO>> login(@RequestBody LoginMemberRequestDTO request) {

        LoginResponseDTO response = memberService.login(request);

        return ResponseEntity.ok(ApiResponse.of(HttpStatus.OK, "로그인에 성공했습니다.", response));
    }

    // Authorization 헤더의 토큰을 검증하고 토큰에 담긴 정보를 반환
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<TokenInfoResponseDTO>> me(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {

        String token = jwtTokenProvider.resolveToken(authorization);
        if (token == null) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Authorization: Bearer {토큰} 헤더가 필요합니다.");
        }

        // 검증에 실패하면 JwtException 발생 -> ApiExceptionHandler에서 401로 응답
        Claims claims = jwtTokenProvider.parseClaim(token);

        return ResponseEntity.ok(ApiResponse.of(HttpStatus.OK, "유효한 토큰입니다.", TokenInfoResponseDTO.from(claims)));
    }

}

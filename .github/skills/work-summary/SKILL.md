---
name: work-summary
description: Summarize completed work in the current task or a user-specified scope. Use only when the user explicitly invokes /work-summary or explicitly asks to use this skill.
argument-hint: "[요약할 범위]"
disable-model-invocation: true
---

# Work Summary

현재 작업에서 실제로 완료한 내용을 핵심 위주로 짧게 요약한다. 사용자가 지정한 범위가 있으면 해당 범위만 다룬다.

## 절차

1. 대화와 확인 가능한 변경·검증 결과를 바탕으로 완료된 작업을 확인한다. 필요할 때만 관련 변경 파일이나 테스트 결과를 읽어 확인한다.
2. 핵심 결과, 주요 변경, 검증 상태, 남은 작업 중 사용자에게 중요한 내용만 추린다.
3. 기본적으로 사용자의 언어로 3~5개 짧은 항목 또는 간결한 단락으로 작성한다.
4. 검증을 하지 않았거나 실패한 경우 이를 명확히 적는다. 미완료 작업을 완료된 것처럼 표현하지 않는다.
5. 파일을 수정하거나 명령을 실행하지 않는다. 이 스킬의 목적은 요약뿐이다.

## 출력 형식

필요한 항목만 골라 사용한다.

- **완료:** 작업 결과
- **주요 변경:** 핵심 파일이나 기능
- **검증:** 실행한 검사와 결과 또는 미실행 사실
- **남은 작업:** 미완료 사항이나 알려진 제한

내용이 단순하면 항목을 줄이고, 반복 설명이나 불필요한 배경은 생략한다.

# 01_5_1_stateless_chat_history

01_5_1_stateless_chat_history: LLM의 무상태성과 대화 기록 누적 전송 메커니즘

```mermaid
sequenceDiagram
    participant C as 클라이언트 (우리 코드)
    participant L as LLM 서버 (Stateless)

    Note over L: LLM은 이전 요청을 기억하지 않음

    rect rgb(240, 249, 255)
    Note over C, L: [Turn 1] 첫 번째 질문
    C->>L: [HumanMessage("내 이름은 송부엉이야")]
    L-->>C: AIMessage("반갑습니다, 송부엉님!")
    Note over C: 대화 목록에 질문과 응답 누적 저장
    end

    rect rgb(254, 243, 199)
    Note over C, L: [Turn 2] 이전 대화를 포함한 두 번째 질문
    C->>L: [HumanMessage_1, AIMessage_1, HumanMessage_2("내 이름이 뭐였지?")]
    L-->>C: AIMessage("송부엉님입니다.")
    Note over C: 대화가 길어질수록 입력 토큰(비용) 증가
    end
```

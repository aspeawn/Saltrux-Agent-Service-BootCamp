# 02_3_2_lcel_pipeline

02_3_2_lcel_pipeline: LCEL 파이프라인의 컴포넌트 연결과 데이터 타입 변환

```mermaid
flowchart LR
    INPUT["입력 딕셔너리 (dict)<br>{ restaurant: '...', question: '...' }"] --> PROMPT["ChatPromptTemplate"]
    PROMPT -->|"출력: ChatPromptValue<br>(메시지 리스트 객체)"| LLM["ChatOpenAI (llm)"]
    LLM -->|"출력: AIMessage<br>(응답 텍스트 + 메타데이터)"| PARSER["StrOutputParser()"]
    PARSER -->|"출력: str<br>(순수 답변 문자열)"| OUTPUT["최종 응답 (str)"]
```

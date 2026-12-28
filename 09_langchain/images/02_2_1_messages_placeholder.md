# 02_2_1_messages_placeholder

02_2_1_messages_placeholder: MessagesPlaceholder의 대화 리스트 언팩(Flatten) 구조

```mermaid
flowchart TD
    DICT["입력 딕셔너리:<br>{ history: [HumanMessage_1, AIMessage_1], question: '내 이름이 뭐였지?' }"] --> TEMPLATE["ChatPromptTemplate.from_messages"]

    subgraph TemplateSlots["프롬프트 템플릿 슬롯 구조"]
        S1["Slot 1: ('system', '너는 오지 레스토랑 직원이다.')"]
        S2["Slot 2: MessagesPlaceholder('history')<br>(대화 기록 리스트가 평탄화되어 삽입)"]
        S3["Slot 3: ('human', '{question}')<br>(문자열 변수 치환)"]
    end

    TEMPLATE --> S1
    TEMPLATE --> S2
    TEMPLATE --> S3

    S1 --> FINAL["완성된 ChatPromptValue (메시지 리스트)"]
    S2 -->|"리스트 Unpack<br>[Human_1, AI_1]"| FINAL
    S3 -->|"단일 메시지<br>Human_2"| FINAL

    FINAL --> RESULT["최종 메시지 구성:<br>[ SystemMessage, HumanMessage_1, AIMessage_1, HumanMessage_2 ]"]
```

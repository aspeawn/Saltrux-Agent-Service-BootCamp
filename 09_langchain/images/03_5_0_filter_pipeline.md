# 03_5_0_filter_pipeline

03_5_0_filter_pipeline: LLM과 백엔드 코드의 명확한 역할 분담

```mermaid
flowchart TD
    USER["손님 자연어 질문<br>'우유 알레르기 있어요. 만원 이하 식사 추천해 줘'"] --> LLM_STEP

    subgraph Step1["[1단계] 비결정적 추론 (LLM의 역할: 조건 추출)"]
        LLM_STEP["llm.with_structured_output(MenuFilter)"]
        LLM_STEP --> FILTER_OBJ["구조화된 조건 객체 (MenuFilter)<br>- category: '식사'<br>- max_price: 10000<br>- exclude_allergens: ['우유']"]
    end

    FILTER_OBJ --> CODE_STEP

    subgraph Step2["[2단계] 결정적 필터링 (애플리케이션 코드 / DB의 역할)"]
        CODE_STEP["find_menus(filter) 파이썬 로직 또는 DB Query"]
        DB[("오지 레스토랑 전체 메뉴 DB<br>(menus 36개)")] --> CODE_STEP
        CODE_STEP --> LOGIC["엄격한 조건문 검사:<br>1. orderableStatus == 'Y'<br>2. parentCategory == '식사'<br>3. menuPrice <= 10000<br>4. '우유' NOT IN allergens"]
    end

    LOGIC --> RESULT["정확하고 안전한 추천 메뉴 리스트 반환<br>(환각 0%, 알레르기 안전 보장)"]
```

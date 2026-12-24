from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import SecretStr

# 환경설정
class Settings(BaseSettings):
    # BaseSettings의 설정을 읽고 처리하는 방식을 정의
    model_config = SettingsConfigDict(
        # .env의 경로
        env_file=".env", # env 파일의 경로
        # 해석방식
        env_file_encoding="utf-8",
        # .env에 Settings의 필드로 선언하지 않는 항목이 있으면 건너띈다.
        extra="ignore"
    )

    app_name: str = "Todo API"
    # SecretStr : 출력해도 값이 보이지 않는 특별한 문자열
    luxia_api_key: str = "SecretStr"


settings = Settings()
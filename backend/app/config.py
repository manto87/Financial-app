from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Financial Modeling Prep API key. Get a free key at https://site.financialmodelingprep.com/
    fmp_api_key: str = ""
    fmp_base_url: str = "https://financialmodelingprep.com/api/v3"

    # Simple in-memory cache TTL (seconds) to stay under FMP rate limits.
    cache_ttl: int = 600

    # CORS origins allowed to call this API (comma separated).
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")
    llm_base_url: str = ""
    llm_api_key: str = ""
    llm_model: str = "gpt-6.3-astra"
    llm_protocol: str = "chat"
    database_url: str = ""
    ragflow_base_url: str = ""
    ragflow_api_key: str = ""
    ragflow_dataset_ids: str = ""
    mori_cookie_secure: bool = False
    mori_model_daily_limit: int = Field(default=20, ge=0)
    mori_request_daily_limit: int = Field(default=60, ge=0)
    mori_model_concurrency: int = Field(default=2, ge=1, le=8)
    mori_storage: Path = ROOT / ".local" / "data"
    mori_origin: str = ""
    mori_buffer_runs: bool = False
    mori_demo_password: str = ""
    mori_web: Path = ROOT / "web" / "dist"
    mori_esbuild: str = str(ROOT / "web/node_modules/.bin/esbuild")

    @property
    def online(self):
        return bool(self.llm_base_url and self.llm_model and self.llm_api_key)

    @property
    def db_url(self):
        return self.database_url or "sqlite:///" + str(self.mori_storage / "mori.db")


@lru_cache
def settings():
    s = Settings()
    s.mori_storage.mkdir(exist_ok=True, parents=True, mode=0o700)
    return s

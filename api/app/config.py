from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración leída del entorno (prefijo SNIFFER_). Ver .env.example."""

    model_config = SettingsConfigDict(env_prefix="SNIFFER_")

    mongo_url: str = "mongodb://mongo:27017"
    mongo_db: str = "sniffer"

    # Firma las cookies de sesión: en producción debe ser un valor largo y aleatorio
    secret_key: str = "dev-only-change-me"
    public_base_url: str = "http://localhost:8000"
    cookie_secure: bool = False
    session_days: int = 30
    login_link_minutes: int = 15
    max_alerts_per_user: int = 10

    smtp_host: str = "mailpit"
    smtp_port: int = 1025
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_starttls: bool = False
    mail_from: str = "Wallapop Sniffer <noreply@sniffer.local>"

    # Token compartido con NiFi para los endpoints /internal (vacío = deshabilitados)
    internal_token: str = ""

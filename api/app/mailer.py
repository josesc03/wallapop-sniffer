from __future__ import annotations

import asyncio
import smtplib
from email.message import EmailMessage

from .config import Settings


class Mailer:
    """Envío por SMTP: Mailpit en desarrollo, Gmail (App Password) en producción."""

    def __init__(self, settings: Settings) -> None:
        self._s = settings

    def _send_sync(self, to: str, subject: str, body: str) -> None:
        message = EmailMessage()
        message["From"] = self._s.mail_from
        message["To"] = to
        message["Subject"] = subject
        message.set_content(body)
        with smtplib.SMTP(self._s.smtp_host, self._s.smtp_port, timeout=10) as smtp:
            if self._s.smtp_starttls:
                smtp.starttls()
            if self._s.smtp_user:
                smtp.login(self._s.smtp_user, self._s.smtp_password)
            smtp.send_message(message)

    async def send(self, to: str, subject: str, body: str) -> None:
        # smtplib es bloqueante: se ejecuta en un hilo para no frenar el servidor
        await asyncio.to_thread(self._send_sync, to, subject, body)

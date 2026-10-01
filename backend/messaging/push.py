"""Push notifications to the athlete app. Best effort: sent in a background thread after commit, and a
failed delivery never fails the request. The app works fully without push — every notification is also
in the athlete's in-app list (`GET /api/notifications/`) and chat arrives live over the WebSocket.

`PUSH_BACKEND` picks the delivery:

- `expo` — Expo's push service (relays to APNs / FCM). Needs a development/store build with an EAS
  project id. Expo refuses requests from sanctioned regions (Iran included), so run the API outside
  them or use `webhook`.
- `webhook` — POSTs `{"tokens", "title", "body", "data"}` to `PUSH_WEBHOOK_URL` (signed with
  `PUSH_WEBHOOK_SECRET` in `X-Baseline-Signature`, HMAC-SHA256 of the body). Point it at a small relay
  outside the sanctions or an adapter for a local service such as Pushe or Najva; it answers
  `{"invalid": [tokens]}` to have dead tokens removed.
- `log` — writes each notification to the server log (the development default).
- `off` — nothing.
"""

import hashlib
import hmac
import json
import logging
import threading
import urllib.request

from django.conf import settings
from django.db import transaction

log = logging.getLogger(__name__)
EXPO_URL = "https://exp.host/--/api/v2/push/send"
BACKENDS = ("expo", "webhook", "log", "off")


def backend() -> str:
    return settings.PUSH_BACKEND if settings.PUSH_BACKEND in BACKENDS else "off"


def _post(messages: list[dict]) -> dict:
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if settings.EXPO_ACCESS_TOKEN:
        headers["Authorization"] = f"Bearer {settings.EXPO_ACCESS_TOKEN}"
    req = urllib.request.Request(EXPO_URL, data=json.dumps(messages).encode(), headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=10) as res:  # noqa: S310 — fixed https URL
        return json.loads(res.read().decode())


def _post_webhook(payload: dict) -> dict:
    body = json.dumps(payload, ensure_ascii=False).encode()
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if settings.PUSH_WEBHOOK_SECRET:
        sig = hmac.new(settings.PUSH_WEBHOOK_SECRET.encode(), body, hashlib.sha256).hexdigest()
        headers["X-Baseline-Signature"] = "sha256=" + sig
    req = urllib.request.Request(settings.PUSH_WEBHOOK_URL, data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=10) as res:  # noqa: S310 — URL set by the operator
        raw = res.read().decode()
        return json.loads(raw) if raw.strip() else {}


def _deliver(messages: list[dict]) -> None:
    """Expo: one message per token; tokens Expo reports as unregistered are removed."""
    from .models import Device

    try:
        tickets = _post(messages).get("data", [])
    except Exception:  # noqa: BLE001 — notifications are best effort
        log.warning("expo push failed (blocked region or no network?)", exc_info=True)
        return
    for msg, ticket in zip(messages, tickets, strict=False):
        if ticket.get("status") == "error" and (ticket.get("details") or {}).get("error") == "DeviceNotRegistered":
            Device.objects.filter(token=msg["to"]).delete()


def _deliver_webhook(payload: dict) -> None:
    from .models import Device

    if not settings.PUSH_WEBHOOK_URL:
        log.warning("PUSH_BACKEND=webhook but PUSH_WEBHOOK_URL is not set")
        return
    try:
        res = _post_webhook(payload)
    except Exception:  # noqa: BLE001
        log.warning("push webhook failed", exc_info=True)
        return
    invalid = res.get("invalid") or []
    if invalid:
        Device.objects.filter(token__in=invalid).delete()


def send(tokens: list[str], title: str, body: str, data: dict | None = None) -> None:
    """Deliver now (in this thread) with the configured backend."""
    kind = backend()
    body = body[:180]
    if not tokens or kind == "off":
        return
    if kind == "log":
        log.info("push → %d device(s): %s — %s %s", len(tokens), title, body, data or {})
    elif kind == "webhook":
        _deliver_webhook({"tokens": tokens, "title": title, "body": body, "data": data or {}})
    else:
        _deliver([{"to": t, "title": title, "body": body, "data": data or {}, "sound": "default"} for t in tokens])


def notify(user_ids, title: str, body: str, data: dict | None = None) -> None:
    """Notify every registered device of these users, after the current transaction commits."""
    if backend() == "off":
        return
    from .models import Device

    def _send():
        tokens = list(Device.objects.filter(user_id__in=[u for u in user_ids if u]).values_list("token", flat=True))
        if not tokens:
            return
        if getattr(settings, "PUSH_SYNC", False):
            send(tokens, title, body, data)
        else:
            threading.Thread(target=send, args=(tokens, title, body, data), daemon=True).start()

    transaction.on_commit(_send)


def token_ok(token: str) -> bool:
    """Expo needs its own token format; other backends take whatever token their SDK gives the app."""
    if backend() == "expo":
        return token.startswith(("ExponentPushToken[", "ExpoPushToken["))
    return 8 <= len(token) <= 255

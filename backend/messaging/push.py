"""Push notifications to the athlete app through Expo's push service (it relays to APNs / FCM).
Sent in a background thread after commit; tokens Expo reports as unregistered are removed."""

import json
import logging
import threading
import urllib.request

from django.conf import settings
from django.db import transaction

log = logging.getLogger(__name__)
EXPO_URL = "https://exp.host/--/api/v2/push/send"


def _post(messages: list[dict]) -> dict:
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if settings.EXPO_ACCESS_TOKEN:
        headers["Authorization"] = f"Bearer {settings.EXPO_ACCESS_TOKEN}"
    req = urllib.request.Request(EXPO_URL, data=json.dumps(messages).encode(), headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=10) as res:  # noqa: S310 — fixed https URL
        return json.loads(res.read().decode())


def _deliver(messages: list[dict]) -> None:
    from .models import Device

    try:
        tickets = _post(messages).get("data", [])
    except Exception:  # noqa: BLE001 — notifications are best effort
        log.exception("expo push failed")
        return
    for msg, ticket in zip(messages, tickets, strict=False):
        if ticket.get("status") == "error" and (ticket.get("details") or {}).get("error") == "DeviceNotRegistered":
            Device.objects.filter(token=msg["to"]).delete()


def notify(user_ids, title: str, body: str, data: dict | None = None) -> None:
    """Notify every registered device of these users."""
    if not settings.EXPO_PUSH_ENABLED:
        return
    from .models import Device

    def _send():
        tokens = list(Device.objects.filter(user_id__in=[u for u in user_ids if u]).values_list("token", flat=True))
        if not tokens:
            return
        messages = [{"to": t, "title": title, "body": body[:180], "data": data or {}, "sound": "default"} for t in tokens]
        if getattr(settings, "PUSH_SYNC", False):
            _deliver(messages)
        else:
            threading.Thread(target=_deliver, args=(messages,), daemon=True).start()

    transaction.on_commit(_send)

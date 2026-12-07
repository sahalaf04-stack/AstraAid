import json
import threading
import time
import urllib.parse
import urllib.request

from config import NOMINATIM_USER_AGENT, REVERSE_GEOCODING
from database import alerts_col

_lock = threading.Lock()
_last_call = 0.0


def reverse_geocode(lat: float, lon: float) -> str | None:
    """Street address for a GPS position from OpenStreetMap Nominatim. Returns None on any failure."""
    global _last_call
    if not REVERSE_GEOCODING:
        return None
    url = "https://nominatim.openstreetmap.org/reverse?" + urllib.parse.urlencode(
        {"format": "jsonv2", "lat": lat, "lon": lon, "zoom": 18}
    )
    req = urllib.request.Request(url, headers={"User-Agent": NOMINATIM_USER_AGENT, "Accept-Language": "en"})
    with _lock:  # Nominatim allows at most one request per second
        wait = 1.1 - (time.time() - _last_call)
        if wait > 0:
            time.sleep(wait)
        _last_call = time.time()
        try:
            with urllib.request.urlopen(req, timeout=6) as resp:
                data = json.load(resp)
        except Exception:
            return None
    name = data.get("display_name") if isinstance(data, dict) else None
    return name[:300] if isinstance(name, str) and name else None


def attach_address(alert_id, lat: float, lon: float) -> None:
    """Background task: look up the address and store it on the alert. The SOS itself is never delayed by this."""
    try:
        address = reverse_geocode(lat, lon)
        if address:
            alerts_col.update_one({"_id": alert_id}, {"$set": {"location_address": address}})
    except Exception:
        pass

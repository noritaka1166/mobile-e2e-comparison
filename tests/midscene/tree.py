"""Return only benchmark controls and outcome labels, never field contents."""
import json
import os
import re
import subprocess
import sys
import urllib.request
import xml.etree.ElementTree as ET

android = os.environ["PLATFORM"] == "android"
if android:
    raw = subprocess.check_output(["adb", "-s", os.environ["DEVICE_ID"],
                                   "exec-out", "uiautomator", "dump", "/dev/tty"], timeout=15)
    xml = raw[:raw.index(b"</hierarchy>") + len(b"</hierarchy>")]
else:
    with urllib.request.urlopen("http://127.0.0.1:8100/source", timeout=15) as response:
        xml = json.load(response)["value"]

hybrid = sys.argv[1:] == ["--hybrid"]
permission = sys.argv[1:] == ["--permission"]
prefixes = ("permission_request", "login_user", "login_code", "login_submit", "choice_", "delay",
            "fetch_", "loading", "row_", "detail_", "blocked_",
            "unicode_input", "unicode_save", "unicode_bytes", "unicode_value")
result = {}
for node in ET.fromstring(xml).iter():
    if android:
        key = node.get("resource-id", "").removeprefix("org.mobilee2e.benchmark:id/")
    else:
        if node.get("visible") != "true":
            continue
        key = node.get("name")
    title = (node.get("text") or node.get("content-desc")) if android else node.get("label")
    if hybrid and title in ("Blue", "Submit"):
        key = title
    if permission and title:
        key = {"while using the app": "allow", "allow while using app": "allow",
               "アプリの使用中は許可": "allow", "許可しない": "deny",
               "don't allow": "deny"}.get(title.lower().replace("’", "'"), key)
    if key in ("permission_status", "home_title", "login_error", "hybrid_result"):
        result[key] = node.get("text" if android else "label")
    elif ((permission and key in ("allow", "deny"))
          or (hybrid and key in ("hybrid_open", "Blue", "Submit"))
          or (key and key.startswith(prefixes))):
        if android:
            x, y, right, bottom = map(int, re.findall(r"-?\d+", node.get("bounds")))
            w, h = right - x, bottom - y
        else:
            x, y, w, h = (float(node.get(k)) for k in ("x", "y", "width", "height"))
        result[key] = {"x": round(x + w / 2), "y": round(y + h / 2)}
        if not key.startswith("login_") and key != "unicode_input":
            result[key].update(text=node.get("text" if android else "label"),
                               enabled=node.get("enabled") == "true")
print(json.dumps(result))

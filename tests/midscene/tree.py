"""Return only benchmark controls and outcome labels, never field contents."""
import json
import os
import re
import subprocess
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

result = {}
for node in ET.fromstring(xml).iter():
    if android:
        key = node.get("resource-id", "").removeprefix("org.mobilee2e.benchmark:id/")
    else:
        if node.get("visible") != "true":
            continue
        key = node.get("name")
    if key in ("home_title", "login_error"):
        result[key] = node.get("text" if android else "label")
    elif key in ("login_user", "login_code", "login_submit"):
        if android:
            x, y, right, bottom = map(int, re.findall(r"-?\d+", node.get("bounds")))
            w, h = right - x, bottom - y
        else:
            x, y, w, h = (float(node.get(k)) for k in ("x", "y", "width", "height"))
        result[key] = {"x": round(x + w / 2), "y": round(y + h / 2)}
print(json.dumps(result))

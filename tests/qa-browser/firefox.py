"""Firefox smoke replay. Use a local geckodriver, browser and disposable profile."""
from pathlib import Path
import base64
import json
import os
import socket
import subprocess
import time
import urllib.request as http

root = Path(__file__).resolve().parents[2]
driver = os.environ.get("GECKODRIVER", "geckodriver")
options = {"args": ["-headless"], "prefs": {"network.dns.disablePrefetch": True, "ui.prefersReducedMotion": 1}}
if os.getenv("FIREFOX"):
    options["binary"] = os.environ["FIREFOX"]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
process = subprocess.Popen([driver, "--port", str(port)], stdout=subprocess.DEVNULL)
session = ""


def call(path, data=None, method=None):
    req = http.Request(f"http://127.0.0.1:{port}" + session + path,
                       None if data is None else json.dumps(data).encode(),
                       {"Content-Type": "application/json"}, method=method)
    with http.urlopen(req, timeout=50) as response:
        return json.load(response)["value"]


def js(source):
    return call("/execute/sync", {"script": source, "args": []})


def click(selector):
    print("Click", selector, flush=True)
    key = call("/element", {"using": "css selector", "value": selector})
    call("/element/" + next(iter(key.values())) + "/click", {})


def capture(name):
    if os.getenv("CAPTURES"):
        dest = Path(os.environ["CAPTURES"]) / ("ff-" + name + ".png")
        dest.write_bytes(base64.b64decode(call("/screenshot")))


try:
    for attempt in range(50):
        try:
            if call("/status")["ready"]:
                break
        except OSError:
            time.sleep(.1)
    caps = {"browserName": "firefox", "moz:firefoxOptions": options}
    result = call("/session", {"capabilities": {"alwaysMatch": caps}})
    session = "/session/" + result["sessionId"]
    print("Firefox", result["capabilities"]["browserVersion"], flush=True)
    call("/url", {"url": (root / "index.html").as_uri() + "#depth=65&first=Sample"})
    assert js("return !location.hash && !document.querySelector('#link-error').hidden")
    for attempt in range(120):
        if js("return !document.getElementById('enter').disabled"):
            break
        time.sleep(.1)
    click("#enter")
    click("nav [data-tab=dossier]")
    assert js("return document.querySelector('#plan').hidden")
    click("#settings > summary")
    click("#pro")
    assert js("return !document.querySelector('#plan').hidden")
    js("const e=document.getElementById('depth'); e.value='39';"
       "e.dispatchEvent(new Event('input',{bubbles:true}))")
    click("#pro-actions [data-tab=brief]")
    assert js("return document.getElementById('spoken').innerText.includes('39 ft')")
    capture("briefing")
    click("#share")
    js("document.getElementById('date').value='2027-05-15'")
    click("#include")
    click("#preview")
    assert js("return document.getElementById('edition-text').textContent.includes('39 ft')")
    capture("invitation")
    print("Passed link, guest, Pro, briefing and preview checks", flush=True)
    # Finish the camera transition before tearing down the interactive graphics context.
    time.sleep(1)
    print("Closing Firefox", flush=True)
finally:
    try:
        if session:
            call("", method="DELETE")
    finally:
        process.terminate()
        process.wait(timeout=10)

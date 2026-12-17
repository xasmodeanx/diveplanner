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
    click("nav [data-tab=plan]")
    assert js("return !document.getElementById('depth').value")
    js("const e=document.getElementById('depth'); e.value='14.2';"
       "e.dispatchEvent(new Event('input',{bubbles:true}))")
    click("nav [data-tab=brief]")
    assert js("return document.getElementById('spoken').innerText.includes('14.2 ft')")
    js("document.getElementById('before').value='Synthetic'")
    click("#present")
    click("#cue-next")
    assert js("return document.querySelector('#cards').open && document.querySelector('#cue-heading').textContent==='Before entering'")
    assert js("return !/14.2|Synthetic/.test(document.querySelector('#cards').innerText)")
    capture("cards")
    click("#end-cards")
    click("#return-private")
    click("nav [data-tab=explore]")
    click("#own")
    click("#extras > summary")
    click("#dive-log")
    click("#punchline summary")
    assert js("return document.querySelector('#memory').innerText.includes('always wears')")
    click("#buoy-story summary")
    assert js("return document.querySelector('#memory').innerText.includes('buddy')")
    capture("bubbles-log")
    click("#dive-log")
    click("#settings > summary")
    click("#settings .storyteller-switch")
    assert js("return document.querySelector('#dive-log').hidden")
    click("#settings > summary")
    click("#settings .storyteller-switch")
    click("#spot")
    click("#later")
    assert js("return document.querySelector('#subject').textContent.includes('Whiskers')")
    capture("spot")
    click("#shelf")
    click("#places > summary")
    click("#stops button:nth-child(5)")
    time.sleep(2)
    capture("wreck")
    if js("return document.body.classList.contains('ready')"):
        # Sample only the unobstructed central canvas. Controls cannot prove a rendered change.
        click("#layers")
        click("#map-tab")
        click("#layer-labels")
        click("#layers")
        assert js("return !document.getElementById('layer-motion').checked")
        def pixels(action):
            return call("/execute/async", {"args": [action], "script": """
             const [selector,done]=arguments;
             document.querySelector(selector).click();
             requestAnimationFrame(()=>{
               const view=document.querySelector('#map canvas');
               const probe=document.createElement('canvas');
               probe.width=128;probe.height=90;
               probe.getContext('2d').drawImage(view,view.width*.3,view.height*.25,
                 view.width*.4,view.height*.4,0,0,128,90);
               done(probe.toDataURL());
             });
            """})
        diver=pixels("#jump")
        capture("diver")
        site=pixels("#perspective")
        capture("site")
        assert len(diver)>4000 and len(site)>4000 and site!=diver
        assert pixels("#perspective")==diver
        assert pixels("#night")!=diver
        assert pixels("#night")==diver
        lake = pixels("#water")
        cutaway = pixels("#water")
        assert lake != diver and cutaway != lake and cutaway != diver
        assert pixels("#water")==diver
        assert js("return document.querySelector('#progress').value==='535'")
        print("Visible diver, overview, return, night and lake changes verified")
    else:
        assert js("return document.querySelector('#scene-status').textContent.includes('unavailable')")
        print("Text fallback exercised. Firefox WebGL unavailable.")
    click("nav [data-tab=brief]")
    assert js("return document.getElementById('before').value==='Synthetic'")
    click("#settings > summary")
    click("#pro summary")
    click("#share")
    js("document.getElementById('date').value='2027-05-15'")
    click("#preview")
    assert js("return document.getElementById('edition-text').textContent.includes('2027-05-15')")
    capture("invitation")
    print("Passed link, personal draft, notes, navigation and invitation checks", flush=True)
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

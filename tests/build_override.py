from pathlib import Path
import json
import re
import textwrap

base = Path(__file__).resolve().parents[1]
src = (base / "config/stash-services.template").read_text()
fallback = (base / "scripts/chatgpt-endpoint-fallback.js").read_text()
scripts = {
    "ChatGPT-Web": ('chatgpt-web.js', "const ENDPOINT = " + json.dumps("https://api.openai.com/compliance/cookie_requirements") + ";\n" + fallback),
    "ChatGPT-App": ('chatgpt-app.js', "const ENDPOINT = " + json.dumps("https://ios.chat.openai.com") + ";\n" + fallback),
    "Google": ('google.js', (base / "scripts/google.js").read_text()),
    "Antigravity": ('antigravity.js', (base / "scripts/antigravity.js").read_text()),
    "Exit-IP": ('exit-ip.js', (base / "scripts/exit-ip.js").read_text()),
}
for name, (filename, script) in scripts.items():
    config = f"    path: ./stash-service-panels/{filename}\n    interval: 3600\n    payload: |-\n"
    src, count = re.subn(r"(?m)^(  StashSvc-" + re.escape(name) + r":\n    url: \S+\n)", lambda m: m[1]+config+textwrap.indent(script.rstrip()+"\n","      "), src)
    assert count == 1, name
(base / "stash-services.stoverride").write_text(src)

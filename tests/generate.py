from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
template = (root / "tests" / "probe-template.js").read_text()
for name, cfg in {
    "google": dict(kind="google", url="https://www.google.com/generate_204", expected=204, success="Google 探针可达"),
    "antigravity": dict(kind="antigravity", url="https://antigravity.google/", expected=200, success="官网可达；客户端未验证"),
    "exit-ip": dict(kind="ip", url="https://my.ippure.com/v1/info", expected=200)
}.items():
    (root / "scripts" / f"{name}.js").write_text("const PROBE = " + json.dumps(cfg, ensure_ascii=False) + ";\n" + template)

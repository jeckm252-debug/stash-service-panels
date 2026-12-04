const PROBE = {"kind": "google", "url": "https://www.google.com/generate_204", "expected": 204, "success": "Google 探针可达"};
/* Stash tile runtime. Generated scripts prepend a fixed PROBE configuration. */
(function () {
  "use strict";
  const started = Date.now();
  const colors = {ok: "#507E66", warning: "#886547", error: "#A04F59", neutral: "#52697F"};
  let finished = false;
  function finish(summary, code, tone) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    $done({
      content: summary + " · " + Math.max(0, Date.now() - started) + " ms · HTTP " + (code || "—"),
      backgroundColor: colors[tone]
    });
  }
  const timer = setTimeout(function () { finish("请求超时", 0, "error"); }, 8000);
  function textField(value, fallback, max) {
    return typeof value === "string" && value.trim()
      ? value.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, max)
      : fallback;
  }
  function normalizedIP(s) {
    if (typeof s !== "string") return null;
    s = s.trim().toLowerCase();
    function ipv4(v) {
      const p = v.split(".");
      return p.length === 4 && p.every(x => /^(0|[1-9][0-9]{0,2})$/.test(x) && Number(x) <= 255)
        ? p.map(Number) : null;
    }
    if (!s.includes(":")) {
      const v = ipv4(s);
      return v ? v.join(".") : null;
    }
    if (s.includes(".")) {
      const last = s.lastIndexOf(":");
      const v = ipv4(s.slice(last + 1));
      if (!v) return null;
      s = s.slice(0, last + 1) + (v[0] * 256 + v[1]).toString(16) + ":" + (v[2] * 256 + v[3]).toString(16);
    }
    const parts = s.split("::");
    if (parts.length > 2) return null;
    const left = parts[0] ? parts[0].split(":") : [];
    const right = parts[1] ? parts[1].split(":") : [];
    const groups = left.concat(right);
    if (!groups.every(x => /^[0-9a-f]{1,4}$/.test(x))) return null;
    const zeros = 8 - groups.length;
    if (parts.length === 1 ? zeros !== 0 : zeros <= 0) return null;
    return left.concat(Array(zeros).fill("0"), right).map(x => parseInt(x, 16).toString(16)).join(":");
  }
  function httpError(code) {
    if (!code) return "未收到有效 HTTP 状态";
    if (code >= 300 && code < 400) return "收到跳转，未跟随";
    if (code === 401 || code === 403 || code === 451) return "请求被限制";
    if (code === 429) return "请求频率受限";
    if (code >= 500) return "服务器或网关异常";
    return "非预期响应";
  }
  function ipResponse(body, code) {
    let data;
    try { data = typeof body === "string" && body.length <= 65536 ? JSON.parse(body) : null; } catch (_) { data = null; }
    const ip = data && normalizedIP(data.ip);
    if (!ip) return finish("未取得有效出口 IP", code, "warning");
    const input = typeof $argument === "string" ? $argument.trim() : "";
    const preset = input === ("${args." + "expected_ip}") ? "" : input;
    const expected = normalizedIP(preset);
    const country = textField(data.country, textField(data.countryCode, "国家未知", 12), 36);
    const isp = textField(data.asOrganization, "运营商未知", 44);
    const result = !preset ? "未设预期 IP" : !expected ? "预设 IP 格式无效" :
      expected === ip ? "IP 一致" : "IP 不一致";
    return finish(data.ip.trim() + " · " + country + " · " + isp + " · " + result, code,
      !preset ? "neutral" : expected === ip ? "ok" : "warning");
  }
  try {
    $httpClient.get({
      url: PROBE.url, timeout: 7, insecure: false,
      "auto-cookie": false, "auto-redirect": false
    }, function (error, response, body) {
      if (finished) return;
      try {
        const raw = response && (response.statusCode || response.status);
        const n = Number(raw);
        const code = Number.isInteger(n) && n >= 100 && n <= 599 ? n : 0;
        if (error) {
          const e = String(error).toLowerCase();
          const label = /timed?\s*out|timeout/.test(e) ? "请求超时" :
            /ssl|tls|certificate/.test(e) ? "TLS 或证书异常" :
            /dns|resolve|name lookup/.test(e) ? "DNS 解析异常" : "网络请求失败";
          return finish(label, code, "error");
        }
        if (code !== PROBE.expected) return finish(httpError(code), code, "warning");
        if (PROBE.kind === "ip") return ipResponse(body, code);
        if (PROBE.kind === "antigravity") {
          const html = typeof body === "string" ? body.slice(0, 262144) : "";
          if (!/<title\b[^>]*>[^<]*\bantigravity\b[^<]*<\/title\s*>/i.test(html)) {
            return finish("收到 200；未确认官网页面", code, "warning");
          }
        }
        return finish(PROBE.success, code, "ok");
      } catch (_) { finish("响应处理异常", 0, "error"); }
    });
  } catch (_) { finish("请求启动失败", 0, "error"); }
})();

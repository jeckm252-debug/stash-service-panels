/* Local fallback when Stash has not downloaded its original ChatGPT script. */
(function () {
  "use strict";
  let done = false;
  const start = Date.now();
  function end(label, code) {
    if (done) return;
    done = true;
    clearTimeout(timer);
    $done({content: "备用探测 · " + label + " · " + (Date.now() - start) + " ms · HTTP " + (code || "—"),
      backgroundColor: "#52697F"});
  }
  const timer = setTimeout(function () { end("请求超时"); }, 8000);
  try {
    $httpClient.get({url: ENDPOINT, timeout: 7, insecure: false, "auto-cookie": false, "auto-redirect": false},
      function (err, response) {
        const status = Number(response && (response.statusCode || response.status));
        if (err || status < 100 || status > 599 || !Number.isInteger(status)) return end("请求失败");
        end(status >= 200 && status < 300 ? "端点已响应，未验服务" : "非 2xx，未验服务", status);
      });
  } catch (_) { end("请求启动失败"); }
})();

# Stash 服务与出口 IP 检测

五个折叠面板：ChatGPT Web、ChatGPT App、Google、Google Antigravity 和出口 IP。用于检测当前实际用于该请求的出口，不修改代理规则，也不需要 HTTPS 解密。

## 安装和校验

已安装旧版可更新这条覆写，然后重新连接 Stash。五个 provider 均有本地启动脚本、独立缓存路径和远端更新地址；不需要先下载五个文件才能开始显示。ChatGPT 在原版尚未下载时明确显示「备用探测」，只报告端点状态和耗时，不判断客户端可用。其远端仍是 Stash 官方原版，通过官方示例使用的 jsDelivr 通道引用固定提交。

1. 在 Stash「第三方服务」中使用 URL 安装本仓库的 `stash-services.stoverride` Raw 地址。也可通过 Stash 支持的远程覆写导入入口安装。
2. 用 Stash 5.0 或更新版，在覆写参数里填写「预期出口 IP」并保存应用。不填则只显示实测值。不需要填写出口服务器、端口、用户名或密码。预期 IP 支持 IPv4/IPv6，IPv4 和 IPv6 出口不同会报告不一致。
3. 在第三方服务界面测试当前出口；如需指定节点，长按该节点进入代理详情查看服务检测。普通请求与指定节点请求可能走不同路线。
4. 国家和运营商（ASN 组织）是 IPPure 的数据库结果，可能有误差；一次 IP 一致不能证明线路一定是住宅 IP，也不能证明长期固定。

## 如何读结果

- ChatGPT Web、App 的远端版本原样引用 StashNetworks 的官方 JavaScript，固定到上游提交，不复制到本仓库。官方原版只测试上游选定的端点和少数响应正文标志。官方脚本显示的 `Available` 不等于登录、发消息、模型或 App 可用；上游原版也不输出耗时或 HTTP 状态，且不能把其阳性结果当成 2xx 的证明。
- Google 检测 `https://www.google.com/generate_204`，预期 204，不测试搜索、账号和其他 Google 服务。
- Antigravity 检测 `https://antigravity.google/`，同时要求 200 及官网标题。不测试客户端登录、模型、配额、区域资格或实际任务运行。
- 自编三项显示从发起请求到收到回调的总耗时，不是 ICMP 延迟。遇到 DNS、TLS、超时、无效响应、HTTP 跳转、限流等会区分提示，且不会跟随跳转。
- IP 查询访问 `https://my.ippure.com/v1/info`。该服务能看到请求的公网来源 IP 和请求所必需的常规网络元数据；脚本不传预设 IP、代理配置、账号、密码、Cookie 或自定义请求头，只在本机做比较。官方 ChatGPT 脚本按上游默认 HTTP 行为请求，无显式认证头或请求体；这是 Stash 脚本，不读取 ChatGPT App 的登录状态。图标及脚本下载也会向各自托管方发出常规请求。

## 来源和测试

- [Stash 官方折叠示例](https://github.com/StashNetworks/misc/tree/badaceebc553bcfe07fb17e33dff466c6f94ffd4/collapsed-tiles)、[面板规范](https://stash.wiki/en/script/tile)、[覆写参数](https://stash.wiki/en/configuration/override)。
- ChatGPT 标志来自 Stash 官方示例，Google 标志来自 Google gstatic，Antigravity 图标来自其官网 favicon 并转为 PNG；商标归各权利人。
- 重建脚本与覆写：`python3 tests/generate.py && python3 tests/build_override.py`；运行模拟 Stash 回调测试：`node tests/check.cjs`。命令行联通性验证不代表在用户 iPhone、订阅和实际节点上通过测试。

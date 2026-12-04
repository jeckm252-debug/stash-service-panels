const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
let count=0;
function check(name, code, body, arg, match, err, special) {
  let cb, timer, request; const out=[];
  const make = { $argument:arg, $done:x=>out.push(x), setTimeout:(f,t)=>{assert.equal(t,8000);timer=f;return 1}, clearTimeout:()=>{},
    $httpClient:{get:(p,f)=>{request=p;cb=f;if(special==='throw')throw Error('safe test')}} };
  vm.runInNewContext(fs.readFileSync('scripts/'+name+'.js','utf8'),make);
  if(special==='timer')timer();
  if(special!=='throw'){cb(err,{statusCode:code},body);cb(err,{status:code},body)}
  assert.equal(out.length,1); assert.match(out[0].content,match); assert.match(out[0].content,/\d+ ms · HTTP (?:\d{3}|—)$/);
  assert.equal(request.insecure,false); assert.equal(request['auto-redirect'],false); assert.equal(request['auto-cookie'],false);
  assert.equal(request.timeout,7); assert.equal(request.headers,undefined); assert.equal(request.body,undefined);
  assert.ok(!arg||!request.url.includes(arg));
  assert.equal(request.url,{google:'https://www.google.com/generate_204',antigravity:'https://antigravity.google/','exit-ip':'https://my.ippure.com/v1/info'}[name]);
  count++;
}
for(const [code,match] of [[204,/Google 探针可达.*204/],[200,/非预期响应.*200/],[302,/未跟随.*302/],[403,/请求被限制.*403/],[429,/频率受限.*429/],[503,/服务器或网关异常.*503/],[0,/未收到有效 HTTP 状态/]])check('google',code,'',null,match);
for(const [err,match] of [['DNS could not resolve',/DNS 解析异常/],['TLS certificate verify failed',/TLS 或证书异常/],['unreachable',/网络请求失败/],['timed out',/请求超时/]])check('google',0,'',null,match,err);
check('google',0,'',null,/请求超时/,null,'timer');check('google',0,'',null,/请求启动失败/,null,'throw');
for(const [status,html,match] of [[200,'<title>Google Antigravity</title>',/官网可达；客户端未验证/],[200,'<title>Proxy sign in</title>',/未确认官网页面/],[403,'',/请求被限制/]])check('antigravity',status,html,null,match);
const ipv4=JSON.stringify({ip:'192.0.2.14',country:'示例国家',asOrganization:'示例运营商'});
for(const [body,arg,match] of [[ipv4,'192.0.2.14',/示例国家.*示例运营商.*IP 一致/],[ipv4,'192.0.2.15',/IP 不一致/],[ipv4,'invalid',/预设 IP 格式无效/],[ipv4,'',/未设预期 IP/],[ipv4,'${args.expected_ip}',/未设预期 IP/],['not JSON','',/未取得有效出口 IP/],['{"ip":"999.0.0.0"}','',/未取得有效出口 IP/],['{"ip":"2001:db8::1"}','2001:0db8:0:0:0:0:0:1',/国家未知.*运营商未知.*IP 一致/],['{"ip":"::ffff:192.0.2.1"}','0:0:0:0:0:ffff:c000:201',/IP 一致/],['{"ip":"2001:db8::1"}','192.0.2.14',/IP 不一致/]])check('exit-ip',200,body,arg,match);
console.log(count+' mock cases passed');

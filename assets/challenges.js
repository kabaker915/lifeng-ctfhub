export const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'web', label: 'Web' },
  { key: 'crypto', label: '密码学' },
  { key: 'logs', label: '日志分析' },
  { key: 'misc', label: '杂项' },
];

export const DIFFS = [
  { key: 'all', label: '全部难度' },
  { key: '1', label: '入门' },
  { key: '2', label: '进阶' },
  { key: '3', label: '困难' },
];

export const DIFF_LABEL = { 1: '入门', 2: '进阶', 3: '困难' };

export const CHALLENGES = [
  // ---------------- Web ----------------
  {
    id: 'w-comment',
    cat: 'web',
    title: '源码里的备注',
    difficulty: 1,
    xp: 20,
    prompt: '开发在商城首页源码里留了一条备注。它不该出现在生产环境。提交备注中的 flag。',
    artifact: {
      lang: 'html',
      text: `<section class="hero">
  <h1>海豚商城</h1>
  <!-- TODO(dev): 上线前删除测试标记 flag{html_comment_leak} -->
  <a href="/login">会员登录</a>
</section>`,
    },
    hints: ['flag 就在 HTML 注释里。', '搜索 <!-- 注释 即可看到。'],
    hash: '7ea34306',
    explain: 'HTML 注释会原样发送给浏览器。源码里的凭据、内网地址与调试标记都可能泄露。上线前应移除注释并做构建期检查。',
  },
  {
    id: 'w-robots',
    cat: 'web',
    title: 'robots.txt 不是门锁',
    difficulty: 1,
    xp: 20,
    prompt: 'robots.txt 只约束爬虫，不约束人。它列出了一个备份路径，访问后返回了 flag。',
    artifact: {
      lang: 'http',
      text: `GET /robots.txt HTTP/1.1
Host: mall.haitun-mall.test

HTTP/1.1 200 OK

User-agent: *
Disallow: /admin/
Disallow: /backup/flag.txt

# GET /backup/flag.txt
HTTP/1.1 200 OK

flag{robots_txt_is_public}`,
    },
    hints: ['robots.txt 通常是公开可读的。', 'Disallow 只是建议，不代表访问会被拒绝。'],
    hash: '018421d8',
    explain: 'robots.txt 是公开约定，不是访问控制。敏感文件不能靠它隐藏，应放在鉴权后并避免可预测路径。',
  },
  {
    id: 'w-param',
    cat: 'web',
    title: '跳转参数的 Base64',
    difficulty: 2,
    xp: 30,
    prompt: '下载接口用 next 参数控制跳转，值看起来是 Base64。解码它，flag 就是解码结果。',
    artifact: {
      lang: 'http',
      text: `GET /download?next=ZmxhZ3tiYXNlNjRfdXJsX3BhcmFtfQ%3D%3D HTTP/1.1
Host: files.haitun-mall.test
Cookie: sid=ali_7f3a`,
    },
    hints: ['URL 里的 %3D 是 = 的编码。', '先 URL 解码，再 Base64 解码。'],
    hash: '6e12c5de',
    explain: '参数值被当作可信的跳转依据，而且只是编码而非签名。敏感字段必须由服务端生成并校验完整性。',
  },
  {
    id: 'w-jwt',
    cat: 'web',
    title: '可读的 JWT Payload',
    difficulty: 2,
    xp: 30,
    prompt: '前端把 JWT 存在 localStorage。Payload 只做了 Base64URL 编码，没有加密。找出 Payload 中的 flag。',
    artifact: {
      lang: 'jwt',
      text: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOjIsInJvbGUiOiJndWVzdCIsIm5vdGUiOiJmbGFne2p3dF9wYXlsb2FkX3JlYWRhYmxlfSJ9.3d9c1a7f9b2e4c6d8a0f1e3b5c7d9a2f`,
    },
    hints: ['JWT 有三段，用点分隔。', '用工具箱的 JWT Payload 解码第二段。'],
    hash: '58e59368',
    explain: 'JWT 的 Header 与 Payload 只是 Base64URL 编码，任何人都能读。不要放敏感数据；安全依赖服务端验签与声明校验。',
  },
  {
    id: 'w-idor',
    cat: 'web',
    title: '换一个订单编号',
    difficulty: 2,
    xp: 30,
    prompt: 'alice 能读取自己的订单 1001。把编号改成 1002，服务端返回了 bob 的订单。找出响应中的 flag。',
    artifact: {
      lang: 'json',
      text: `GET /api/v1/orders/1002 HTTP/1.1
Cookie: sid=alice-7f3a

HTTP/1.1 200 OK

{
  "id": 1002,
  "owner": "bob",
  "total": 129.0,
  "items": ["HF-09 桌面风扇"],
  "internal_remark": "flag{idor_1002}"
}`,
    },
    hints: ['接口只校验了是否登录。', '对象编号是递增的，尝试相邻值。'],
    hash: '08b3917d',
    explain: '对象级授权缺失（IDOR）。查询必须绑定会话用户，例如 WHERE id = ? AND user_id = ?；无权限与不存在统一返回 404。',
  },
  {
    id: 'w-traversal',
    cat: 'web',
    title: '点号点点的下载接口',
    difficulty: 3,
    xp: 40,
    prompt: '下载接口的 file 参数没有做路径约束。通过 ../ 跳出下载目录后，读到了 flag.txt。',
    artifact: {
      lang: 'http',
      text: `GET /download?file=../../../../flag.txt HTTP/1.1
Host: files.haitun-mall.test

HTTP/1.1 200 OK
Content-Type: text/plain

flag{path_traversal_etc_passwd}`,
    },
    hints: ['../ 用来跳出当前目录。', '响应体就是 flag。'],
    hash: '566d84a9',
    explain: '路径穿越。修复需规范化路径（realpath）并校验结果仍在允许目录内，同时拒绝绝对路径与空字节。',
  },

  // ---------------- Crypto ----------------
  {
    id: 'c-base64',
    cat: 'crypto',
    title: 'Base64 入门',
    difficulty: 1,
    xp: 20,
    prompt: '解码下面的 Base64，结果就是 flag。',
    artifact: {
      lang: 'text',
      text: 'ZmxhZ3tiYXNlNjRfZGVjb2RlZH0=',
    },
    hints: ['Base64 不是加密。', '工具箱可以直接解码。'],
    hash: '82c67fc9',
    explain: 'Base64 只是把字节表示成文本，任何人都能还原。它不提供机密性，也不能替代加密或签名。',
  },
  {
    id: 'c-caesar',
    cat: 'crypto',
    title: '凯撒的位移',
    difficulty: 1,
    xp: 20,
    prompt: '这是一段凯撒位移密文，加密时字母向右移动了 3 位。解出明文。',
    artifact: {
      lang: 'text',
      text: 'iodj{fdhvdu_vkliw}',
    },
    hints: ['凯撒就是把字母表整体平移。', '向右移 3 加密，解密就向左移 3。'],
    hash: '846b476f',
    explain: '凯撒密码只有 25 种可能位移，暴力枚举即可破解。它属于古典密码，不能用于任何真实保护。',
  },
  {
    id: 'c-hex',
    cat: 'crypto',
    title: '十六进制还原',
    difficulty: 1,
    xp: 20,
    prompt: '把下面的十六进制还原成文本。',
    artifact: {
      lang: 'hex',
      text: '666c61677b6865785f6465636f6465647d',
    },
    hints: ['每两个十六进制字符是一个字节。', '解码后的字节按 UTF-8 读即可。'],
    hash: 'fcc9e08f',
    explain: '十六进制是字节的另一种写法，同样只是编码。分析二进制、哈希与网络数据时经常需要来回转换。',
  },
  {
    id: 'c-rot13',
    cat: 'crypto',
    title: 'ROT13',
    difficulty: 2,
    xp: 30,
    prompt: 'ROT13 把字母移动 13 位，加密和解密是同一个操作。解出明文。',
    artifact: {
      lang: 'text',
      text: 'synt{ebg13_vf_boshfpngvba}',
    },
    hints: ['再执行一次 ROT13 就会还原。', '工具箱里可以直接选 ROT13。'],
    hash: 'b4ad0df5',
    explain: 'ROT13 没有密钥，只是混淆。它能防止一眼看穿，但不能提供任何安全性。',
  },
  {
    id: 'c-morse',
    cat: 'crypto',
    title: '摩斯电码',
    difficulty: 2,
    xp: 30,
    prompt: '解出摩斯电码内容，按 FLAG 格式提交：flag{内容}，全小写，单词之间用下划线。',
    artifact: {
      lang: 'morse',
      text: '..-. .-.. .- --. / -- --- .-. ... . / -.-. --- -.. .',
    },
    hints: ['斜杠代表单词分隔。', '解码结果是三个英文单词。'],
    hash: 'd8e8ead9',
    explain: '摩斯电码用长短信号表示字符，斜杠分隔单词。它是编码而非加密，任何人都能解码。',
  },
  {
    id: 'c-xor',
    cat: 'crypto',
    title: '单字节异或',
    difficulty: 3,
    xp: 40,
    prompt: '这串十六进制是明文与单字节密钥 0x2a 异或的结果。还原明文。',
    artifact: {
      lang: 'hex',
      text: '4c464b4d51524558755943444d464f7548535e4f57',
    },
    hints: ['异或两次同一个值会还原。', '第一个字节 0x4c ^ 0x2a = 0x66，对应字母 f。'],
    hash: 'e1ba1fc0',
    explain: '单字节异或的密钥空间只有 256，统计字符频率即可破解。真实场景应使用带认证的现代加密（如 AES-GCM）。',
  },

  // ---------------- Logs ----------------
  {
    id: 'l-brute',
    cat: 'logs',
    title: '失败洪峰之后',
    difficulty: 1,
    xp: 20,
    prompt: '这是一段 Windows 登录日志。爆破失败洪峰后，有一个来源成功登录。提交成功登录的来源 IP，格式 flag{IP}。',
    artifact: {
      lang: 'log',
      text: `2026-11-29 03:10:02 4625 admin 198.51.100.23 LogonType=3
2026-11-29 03:10:19 4625 admin 198.51.100.23 LogonType=3
2026-11-29 03:10:37 4625 admin 198.51.100.23 LogonType=3
2026-11-29 03:11:02 4625 admin 198.51.100.23 LogonType=3
2026-11-29 03:11:40 4624 admin 198.51.100.23 LogonType=10
2026-11-29 03:12:05 4672 admin 198.51.100.23 SpecialPrivileges`,
    },
    hints: ['4625 是登录失败，4624 是登录成功。', '看最后一列之前的来源 IP。'],
    hash: '81181f47',
    explain: '失败洪峰后紧跟成功登录，是爆破或撞库得手的典型信号。应立即核查来源、登录类型与登录后的进程和网络行为。',
  },
  {
    id: 'l-sqli-ip',
    cat: 'logs',
    title: '谁在打 SQL 注入',
    difficulty: 1,
    xp: 20,
    prompt: '从访问日志中找出持续发送 SQL 注入 payload 的来源 IP，格式 flag{IP}。',
    artifact: {
      lang: 'log',
      text: `203.0.113.77 - - [29/Nov/2026:21:04:11 +0800] "GET /product?id=1%27%20OR%20%271%27=%271 HTTP/1.1" 200 512
203.0.113.77 - - [29/Nov/2026:21:04:19 +0800] "GET /product?id=1%20AND%20SLEEP(2) HTTP/1.1" 200 128
198.51.100.9 - - [29/Nov/2026:21:04:25 +0800] "GET /static/app.js HTTP/1.1" 200 8123
203.0.113.77 - - [29/Nov/2026:21:04:40 +0800] "GET /product?id=1%20UNION%20SELECT%20version() HTTP/1.1" 500 96`,
    },
    hints: ['payload 里有单引号、SLEEP 与 UNION。', '三条可疑请求来自同一个 IP。'],
    hash: '4cd5fef3',
    explain: '同一来源在短时间内发送多种注入 payload，是自动化扫描或手工测试的特征。结合响应码与后续行为判断是否成功。',
  },
  {
    id: 'l-webshell',
    cat: 'logs',
    title: '上传目录里的脚本',
    difficulty: 2,
    xp: 30,
    prompt: '攻击者上传了脚本并通过它执行命令。提交 WebShell 的文件名，点号换成下划线，格式 flag{文件名}。',
    artifact: {
      lang: 'log',
      text: `198.51.100.23 - - [29/Nov/2026:22:01:10 +0800] "POST /upload HTTP/1.1" 200 88
198.51.100.23 - - [29/Nov/2026:22:01:42 +0800] "GET /uploads/2026/shell.php?cmd=whoami HTTP/1.1" 200 412
198.51.100.23 - - [29/Nov/2026:22:02:05 +0800] "GET /uploads/2026/shell.php?cmd=id HTTP/1.1" 200 455
198.51.100.23 - - [29/Nov/2026:22:02:20 +0800] "GET /uploads/2026/shell.php?cmd=ls HTTP/1.1" 200 780`,
    },
    hints: ['上传接口之后，开始访问一个陌生脚本。', '文件名是 shell.php，按格式写成 shell_php。'],
    hash: '69a9e4f4',
    explain: '上传目录可执行脚本是 WebShell 的温床。修复要把存储与解析分离：上传目录禁止执行、使用独立域名或对象存储，并校验文件类型。',
  },
  {
    id: 'l-rdp',
    cat: 'logs',
    title: '类型 10 的远程桌面',
    difficulty: 2,
    xp: 30,
    prompt: '4624 事件中登录类型 10 表示远程桌面。这次远程桌面登录使用了哪个账号？格式 flag{账号}。',
    artifact: {
      lang: 'log',
      text: `2026-11-29 04:02:11 4624 svc_backup 198.51.100.23 LogonType=10
2026-11-29 04:02:14 4672 svc_backup SpecialPrivileges`,
    },
    hints: ['看 4624 事件的账号列。', '登录类型 10 表示远程桌面。'],
    hash: 'e2334504',
    explain: '服务账号通过远程桌面登录往往偏离基线。应结合来源 IP、登录时间与后续操作判断是否为横向移动。',
  },
  {
    id: 'l-log64',
    cat: 'logs',
    title: '日志里的 Base64 命令',
    difficulty: 2,
    xp: 30,
    prompt: '访问日志里的 cmd 参数是 Base64。解码它，得到攻击者执行的命令，命令中包含 flag。',
    artifact: {
      lang: 'log',
      text: `203.0.113.77 - - [29/Nov/2026:22:10:01 +0800] "GET /upload.php?cmd=ZWNobyBmbGFne2xvZ19iYXNlNjR9 HTTP/1.1" 200 412`,
    },
    hints: ['cmd 的值只包含 Base64 字符。', '解码后是一条 echo 命令。'],
    hash: '84f41a13',
    explain: '攻击者常用编码隐藏命令内容。日志分析时应对异常参数做解码，再结合进程与响应判断执行结果。',
  },
  {
    id: 'l-dns',
    cat: 'logs',
    title: '可疑的 DNS 子域',
    difficulty: 3,
    xp: 40,
    prompt: '主机持续向可疑域名发起 DNS 查询，中间一条的子域是 Base64 编码。解码后得到 flag。',
    artifact: {
      lang: 'log',
      text: `2026-11-29 05:12:01 query aGVsbG8.evil.test
2026-11-29 05:12:03 query ZmxhZ3tkbnNfZXhmaWx9.evil.test
2026-11-29 05:12:05 query d29ybGQ.evil.test`,
    },
    hints: ['每条查询的子域都是一段独立编码。', '中间那条解码后以 flag{ 开头。'],
    hash: 'ad7ec5d7',
    explain: 'DNS 外传把数据编码进子域，绕过传统 HTTP 检测。检测应关注异常域名、超长子域、高频查询与不常见记录类型。',
  },

  // ---------------- Misc ----------------
  {
    id: 'm-png',
    cat: 'misc',
    title: '文件头后面的 ASCII',
    difficulty: 1,
    xp: 20,
    prompt: '文件头之后跟着一段十六进制 ASCII。还原它，得到 flag。',
    artifact: {
      lang: 'hex',
      text: '89504e470d0a1a0a666c61677b706e675f6865616465727d',
    },
    hints: ['前 8 个字节是 PNG 文件头。', '从第 9 个字节开始每两个一组还原 ASCII。'],
    hash: '734e7864',
    explain: '89 50 4E 47 0D 0A 1A 0A 是 PNG 的魔数。识别文件类型不能只看扩展名，要看文件头。',
  },
  {
    id: 'm-zip',
    cat: 'misc',
    title: '压缩包的开头',
    difficulty: 1,
    xp: 20,
    prompt: '这段十六进制以一个常见压缩格式的文件头开始，后面跟着 ASCII。还原 flag。',
    artifact: {
      lang: 'hex',
      text: '504b0304666c61677b7a69705f6865616465727d',
    },
    hints: ['50 4B 03 04 是 ZIP 的文件头。', '文件头之后每两个字符一组转 ASCII。'],
    hash: '0fdf040c',
    explain: 'ZIP 文件以 PK 开头（50 4B）。文件头识别常用于判断被改扩展名的样本，也是取证的基本功。',
  },
  {
    id: 'm-ascii',
    cat: 'misc',
    title: '十进制 ASCII',
    difficulty: 1,
    xp: 20,
    prompt: '把下面这串十进制数字按 ASCII 还原成文本。',
    artifact: {
      lang: 'text',
      text: '102 108 97 103 123 97 115 99 105 105 95 99 111 100 101 115 125',
    },
    hints: ['每个数字对应一个 ASCII 字符。', '102 是 f，108 是 l。'],
    hash: '7ee515f5',
    explain: 'ASCII 十进制是最基础的字符编码。分析日志与二进制时，经常需要在十进制、十六进制与文本之间转换。',
  },
  {
    id: 'm-reverse',
    cat: 'misc',
    title: '倒着读',
    difficulty: 1,
    xp: 20,
    prompt: '把下面的字符串反过来读，就是 flag。',
    artifact: {
      lang: 'text',
      text: '}txet_esrever{galf',
    },
    hints: ['从右往左读。', 'flag{ 在最后面。'],
    hash: '23521697',
    explain: '字符串反转只是最简单的混淆。遇到「看起来不像任何已知编码」的文本时，先试试反转与位移。',
  },
  {
    id: 'm-ts',
    cat: 'misc',
    title: '时间戳换算',
    difficulty: 2,
    xp: 30,
    prompt: '这是 Unix 时间戳（秒）。转换成 UTC 日期，按 flag{YYYY_MM_DD} 提交。',
    artifact: {
      lang: 'text',
      text: '1700000000',
    },
    hints: ['Unix 时间戳从 1970-01-01 开始按秒计数。', '转换结果是 2023 年 11 月的某一天。'],
    hash: '21b0027b',
    explain: '时间戳是日志与取证中的常见字段。分析事件时先统一时区与格式，再对齐主机、网络与应用日志。',
  },
  {
    id: 'm-letters',
    cat: 'misc',
    title: '首字母',
    difficulty: 2,
    xp: 30,
    prompt: '每句的首字母连起来是 flag 的正文（形如 FLAG...）。转换为小写，单词之间用下划线，按 flag{...} 提交。',
    artifact: {
      lang: 'text',
      text: `Find the hidden message.
Inspect each sentence beginning.
Read the first letters.
Scan them in order.
Take your time.
Line them up carefully.
Every letter counts.
Trace the pattern.
Then read the result.
Enter it in lowercase.
Remember the format.
Separate words with underscores.`,
    },
    hints: ['只取每一行的第一个字母。', '连起来是 FIRSTLETTERS。'],
    hash: '67d4fbbf',
    explain: '隐写不一定藏在二进制里，也可能藏在排版、首字母与空白中。分析文本时留意结构与异常模式。',
  },
];

<div align="center">

<img src="fpk/ICON_256.PNG" width="112" alt="终端">

# 终端 · Hatchway

在 fnOS 桌面里打开终端：登录 fnOS 的是谁，打开的就是谁的 shell。<br>
不用再输密码，不开端口，不用开启 SSH，不用 Docker。

![平台](https://img.shields.io/badge/fnOS-x86%20%7C%20arm%20%C2%B7%201.2.0401%2B-1677ff)
[![许可证](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-Apache--2.0-1677ff)](LICENSE)
[![基于 ttyd](https://img.shields.io/badge/%E5%9F%BA%E4%BA%8E-ttyd-1677ff)](https://github.com/tsl0922/ttyd)

[安装](#-安装和升级) · [快捷键](#️-快捷键) · [常见问题](#-常见问题)

</div>

![终端（左亮色、右暗色，跟随 fnOS 主题）](screenshots/home-split.png)

<table>
<tr>
<td width="33%" valign="top">

**打开就能用**<br>
用 fnOS 的登录状态直接进自己的 shell，多个用户各用各的，互不影响。

</td>
<td width="33%" valign="top">

**标签和分屏**<br>
多开、分屏、查找、换配色、改快捷键，用起来像桌面上的终端软件。

</td>
<td width="33%" valign="top">

**SSH 主机**<br>
把常用的服务器存下来，点一下就连，可以和本机终端并排放。

</td>
</tr>
</table>

## 💭 为什么做

想在 NAS 上敲几条命令，通常得先打开系统的 SSH，再找一台装了客户端的电脑；在手机上就更麻烦。通用的网页终端可以省掉客户端，但往往要多开一个端口、多记一套密码，或者装在 Docker 里，进去看到的是容器而不是 NAS 本身。

这个应用想做成像系统自带的那样：从 fnOS 桌面点开，就是你自己的 shell。

## ✨ 能做什么

### 本机终端

- **身份就是 fnOS 的登录用户**：文件权限、`sudo` 能不能用，完全由 Linux 决定，应用不加也不减。
- **标签和分屏**：可以左右、上下分屏，拖动调整大小；新终端默认沿用当前目录。
- **标签位置**：fnOS 窗口里默认在顶部，单独在浏览器里打开时默认是侧栏，可以在设置里固定成一种。
- **选择 shell**：系统里装了 bash、zsh、fish 等，就能在应用里选用哪个，不改系统里登记的默认 shell。
- **关闭前询问**：只在终端里还有程序在运行时才问。
- **闲置断开**：停在提示符上 30 分钟没人用就断开，有程序在跑的不会断；时间可以改，也可以关掉。

### SSH 主机

- 保存地址、端口、用户名、密码或密钥、跳板机、连上后执行的命令，可以分组和标颜色。
- 会列出你 `~/.ssh/config` 里已有的主机，**只读取，不修改**。
- 不想保存的，直接输入 `用户@地址:端口` 就能连。

### 外观和操作

- 9 套配色，默认跟随 fnOS 的亮暗；字体、字号、行距、光标都可以调。
- 快捷键都可以改。
- 手机上换成手机布局：左右滑动切换终端，底部有 Esc、Tab、Ctrl、方向键。

## 🚫 不能做什么

- **断开后继续运行**：关掉窗口或断开连接，里面的程序就会结束。要长时间跑的任务，用 `tmux`、`screen` 或 `nohup`。
- **代替权限管理**：谁能登录 fnOS，谁就能打开自己的终端。应用不另外限制，也不提权。
- **图形化传文件**：没有 SFTP 界面，传文件用 fnOS 的文件管理，或者 `scp`、`rsync`。

## 🖼️ 截图

<table>
<tr>
<td width="50%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/desktop/terminal.png">
  <img alt="分屏：左边本机，右边 SSH" src="screenshots/desktop/terminal-light.png">
</picture>

</td>
<td width="50%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/desktop/open.png">
  <img alt="新建或切换终端" src="screenshots/desktop/open-light.png">
</picture>

</td>
</tr>
<tr>
<td width="50%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/desktop/hosts.png">
  <img alt="SSH 主机" src="screenshots/desktop/hosts-light.png">
</picture>

</td>
<td width="50%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/desktop/settings.png">
  <img alt="设置" src="screenshots/desktop/settings-light.png">
</picture>

</td>
</tr>
</table>

<details>
<summary>📱 手机上自动换成手机布局，点击展开截图</summary>

<table>
<tr>
<td width="33%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/phone/terminal.png">
  <img alt="手机 · 终端" src="screenshots/phone/terminal-light.png">
</picture>

</td>
<td width="33%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/phone/list.png">
  <img alt="手机 · 已打开的终端" src="screenshots/phone/list-light.png">
</picture>

</td>
<td width="33%">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/phone/hosts.png">
  <img alt="手机 · SSH 主机" src="screenshots/phone/hosts-light.png">
</picture>

</td>
</tr>
</table>

</details>

## 📦 安装和升级

推荐在 fnOS 应用中心搜索“终端”，安装和升级都在应用中心完成。也可以在 [Releases](https://github.com/mrxxaxx/hatchway/releases) 下载和 NAS 平台对应的 `.fpk`（`x86` 或 `arm`）手动安装。升级时 SSH 主机和保存的密码都会保留。**升级会断开正在用的终端**，先把手头的事做完。

最低 fnOS 版本 1.2.0401，x86 和 arm 都已验证可用，遇到问题欢迎反馈。

应用不收集任何数据，自己也不联网，只连接你指定的 SSH 主机。

## ⌨️ 快捷键

标签和分屏用 `Alt+Shift`，终端里的内容用 `Ctrl+Shift`。常用的几个：

| 操作 | Windows / Linux | macOS |
| --- | --- | --- |
| 新建或切换终端 | `Alt+Shift+T` | `⌥⇧T` |
| 再开一个一样的 | `Alt+Shift+D` | `⌥⇧D` |
| 向右 / 向下分屏 | `Alt+Shift+=` / `Alt+Shift+-` | `⌥⇧=` / `⌥⇧-` |
| 上一个 / 下一个标签 | `Alt+Shift+←` / `Alt+Shift+→` | `⌥⇧←` / `⌥⇧→` |
| 关闭当前终端 | `Alt+Shift+W` | `⌥⇧W` |
| SSH 主机 | `Alt+Shift+S` | `⌥⇧S` |
| 复制 / 粘贴 | `Ctrl+Shift+C` / `Ctrl+Shift+V` | `⌘C` / `⌘V` |
| 查找 | `Ctrl+Shift+F` | `⌘F` |

全部快捷键在“设置 → 快捷键”里，点一下就能改。

## 💾 数据与备份

| 位置 | 内容 |
| --- | --- |
| `/vol<n>/@apphome/hatchway/<用户编号>/` | 这个用户在应用里添加的 SSH 主机，只有本人和 root 能读 |
| `/vol<n>/@apphome/hatchway/.secret/` | 保存的 SSH 密码（加密）和加密用的密钥，只有 root 能读 |
| 浏览器 | 外观、快捷键等设置，换一个浏览器要重新设 |

`<n>` 是安装时选的存储空间。密钥和密码存在同一个目录里，所以拿到整个目录就能解出密码，备份请妥善保管。

卸载时可以选择保留或删除这些数据。无论选哪个，都不会动任何用户家目录里的东西。

## ❓ 常见问题

**`sudo` 提示没有权限？**
应用只负责以你的身份打开 shell。能不能用 `sudo` 由系统决定，fnOS 上通常只有管理员可以。

**提示 `No directory, logging in with HOME=/`？**
这个用户没有家目录，终端会从 `/` 开始，照样能用。应用不会替你创建家目录。

**关掉窗口后，正在跑的命令没了？**
这是正常的。需要一直跑的，先运行 `tmux`，再在里面执行；下次打开终端用 `tmux attach` 接回来。

**按快捷键没反应，或者被浏览器抢走了？**
有些组合键浏览器或系统会先拿走，在“设置 → 快捷键”里换一个即可。

**最多能开多少个？**
所有用户加起来同时 32 个，分屏里的每一格算一个。

**终端打不开，怎么看日志？**
用管理员身份运行 `sudo journalctl -t hatchway`。里面有谁在什么时候打开、关闭了终端，连了哪台 SSH 主机；不记录输入和输出的内容。

## 🛡️ 怎么做到不用密码又安全

- 页面和连接都走 fnOS 的统一网关，没登录 fnOS 打不开。应用自己不监听网络端口，只有一个仅 root 可连的本机 socket。
- 登录的是谁由网关告知，应用据此切换到对应的 Linux 用户。常驻的 ttyd 以 root 运行，只是为了能切换用户，打开的 shell 都是用户本人的身份。
- 每次启动随机生成口令，防止别的网站借你的登录状态连进终端。

终端里能做的事很多，请像保护 SSH 密码一样保护 fnOS 的登录；从外网访问时请使用 HTTPS。

## 🔧 构建

需要 Node.js、Python 3 和 Linux 版 [fnpack](https://developer.fnnas.com/docs/cli/fnpack/)，在 x86_64 的 Linux 上运行：

```bash
scripts/build.sh 1.0.0        # 构建前端并打包 x86，产物在 build/
scripts/build.sh 1.0.0 arm    # 打包 arm，要先打过一次 x86
```

默认打出来的包没有签名，只适合自己安装。要签名就设置 `FNPACK_KEY`（私钥文件）和 `FNPACK_CERT`（证书文件），需要 fnpack 1.3 以上。

- `frontend/`：界面（Vue 3），构建成单个 HTML 文件。
- `fpk/`：安装包模板。`app/bin/session` 负责按登录的人切换用户，`app/bin/sshhosts` 负责 SSH 主机。
- ttyd 使用官方发布的程序，打包时下载并核对校验值。

## ☕ 赞赏

为爱发电，电费随缘。

如果这个终端帮你省了点事，可以用微信扫码充点电，几块钱也是心意。留言写上“终端”，我就知道是哪个应用收到的。赞赏不会解锁任何功能，所有功能本来就都是你的。

<img src="frontend/src/assets/wechat.png" alt="微信赞赏码" width="200">

## 💬 反馈

遇到问题或有建议，欢迎[提 Issue](https://github.com/mrxxaxx/hatchway/issues)。

## 🔒 安全问题

发现安全漏洞请不要公开提 Issue，见 [SECURITY.md](SECURITY.md)。

## 📄 许可证

Apache-2.0，见 [LICENSE](LICENSE)。用到的开源软件和它们的许可证见 [NOTICE](fpk/app/NOTICE)。

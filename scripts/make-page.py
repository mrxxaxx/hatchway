"""把 ttyd 自带前端填进我们的页面，合成一个 index.html（ttyd 只能提供一个页面）。

用法：make-page.py <ttyd 自带页面> <frontend/dist/index.html> <输出文件> <版本>
"""
import pathlib
import re
import sys

ttyd_page, ours, out = map(pathlib.Path, sys.argv[1:4])
read = lambda p: p.read_text(encoding="utf-8")

page = read(ttyd_page)
css = re.search(r'<style type="text/css">(.*?)</style>', page, re.S).group(1)
js = page[page.index('<script type="text/javascript">') + len('<script type="text/javascript">'):page.rindex("</script>")]

for old, new in {
    '"Press ⏎ to Reconnect"': '"按回车重新打开"',
    '"Reconnecting..."': '"正在重新连接…"',
    '"Reconnected"': '"已重新连接"',
    '"Connection Closed"': '"连接已断开"',
}.items():
    if old not in js:
        sys.exit(f"ttyd 页面里找不到 {old}，版本变了？")
    js = js.replace(old, new)

parts = {"ttyd.css": css, "ttyd.js": js}
for name, text in parts.items():
    if re.search(r"</script|</style|<!--", text, re.I):
        sys.exit(f"{name} 里有会打断页面的标签")

html = read(ours)
empty = '<meta name="version" content="">'
if html.count(empty) != 1:
    sys.exit(f"页面里找不到 {empty}")
html = html.replace(empty, f'<meta name="version" content="{sys.argv[4]}">')

html = re.sub(r"/\*@@([\w.]+)@@\*/", lambda m: parts.pop(m.group(1)), html)
if parts:
    sys.exit(f"没有用上：{', '.join(parts)}")
out.write_text(html, encoding="utf-8", newline="\n")

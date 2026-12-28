"""生成应用图标（只用标准库）：python scripts/make-icon.py，输出到 fpk/。"""
import math
import pathlib
import struct
import zlib

FPK = pathlib.Path(__file__).resolve().parent.parent / "fpk"

def seg(px, py, ax, ay, bx, by):
    """点到线段的距离。"""
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)

def pixel(x, y, aa):
    """x、y 为 0..1 的坐标，aa 为一个像素的宽度。"""
    r = 0.22
    qx, qy = abs(x - 0.5) - 0.5 + r, abs(y - 0.5) - 0.5 + r
    box = math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r
    alpha = max(0, min(1, 0.5 - box / aa))
    prompt = min(seg(x, y, 0.27, 0.33, 0.45, 0.5), seg(x, y, 0.45, 0.5, 0.27, 0.67))
    line = seg(x, y, 0.54, 0.68, 0.74, 0.68)
    ink = max(0, min(1, 0.5 - (min(prompt, line) - 0.042) / aa))
    bg = (round(46 - 18 * y), round(56 - 20 * y), round(74 - 24 * y))
    fg = (120, 230, 170) if prompt < line else (240, 244, 248)
    return bytes(round(b + (f - b) * ink) for b, f in zip(bg, fg)) + bytes([round(alpha * 255)])

def png(n):
    rows = b"".join(
        b"\0" + b"".join(pixel((x + 0.5) / n, (y + 0.5) / n, 1 / n) for x in range(n)) for y in range(n))

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b""))

images = FPK / "app" / "ui" / "images"
images.mkdir(parents=True, exist_ok=True)
for size, name in ((64, "ICON.PNG"), (256, "ICON_256.PNG")):
    data = png(size)
    (FPK / name).write_bytes(data)
    (images / f"icon_{size}.png").write_bytes(data)

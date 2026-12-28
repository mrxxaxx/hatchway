#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BUILD="${ROOT}/build"
FNPACK="${FNPACK:-fnpack}"
TTYD_VERSION=1.7.7

die() { echo "错误：$*" >&2; exit 1; }

version="${1:-}"; platform="${2:-x86}"
[[ "${version}" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9]+)?$ ]] || die "用法：build.sh <版本 x.y.z> [x86|arm]"
case "${platform}" in
    x86) arch=x86_64; sum=8a217c968aba172e0dbf3f34447218dc015bc4d5e59bf51db2f2cd12b7be4f55 ;;
    arm) arch=aarch64; sum=b38acadd89d1d396a0f5649aa52c539edbad07f4bc7348b27b4f4b7219dd4165 ;;
    *) die "不支持的平台：${platform}" ;;
esac

mkdir -p "${BUILD}"

ours="${ROOT}/frontend/dist/index.html"
if command -v npm >/dev/null; then
    (cd "${ROOT}/frontend" && npm ci --no-fund --no-audit && npm run build)
fi
[ -f "${ours}" ] || die "没有 frontend/dist，先在有 npm 的机器上运行：cd frontend && npm ci && npm run build"

page="${BUILD}/ttyd-${TTYD_VERSION}.html"
make_page() {
    [ "$(uname -m)" = x86_64 ] || die "取 ttyd 自带页面需要在 x86_64 上运行"
    local dir pid
    dir="$(mktemp -d)"
    "${ttyd}" -i "${dir}/t.sock" true >/dev/null 2>&1 &
    pid=$!
    for _ in $(seq 25); do
        curl -fs --max-time 5 --compressed --unix-socket "${dir}/t.sock" -o "${page}.tmp" http://x/ && break
        sleep 0.2
    done
    kill "${pid}"; wait "${pid}" 2>/dev/null || true
    rm -rf "${dir}"
    grep -qF '</body>' "${page}.tmp" || die "没有取到 ttyd 自带页面"
    mv "${page}.tmp" "${page}"
}
[ -f "${page}" ] || [ "${platform}" = x86 ] || die "先打一次 x86 包，生成 ${page}"

ttyd="${BUILD}/ttyd-${TTYD_VERSION}.${arch}"
verify() { echo "${sum}  ${ttyd}" | sha256sum -c --status 2>/dev/null; }
for _ in 1 2 3; do
    verify && break
    curl -fsSL --connect-timeout 5 --max-time 20 -o "${ttyd}" \
        "https://github.com/tsl0922/ttyd/releases/download/${TTYD_VERSION}/ttyd.${arch}" || true
done
verify || die "ttyd 下载失败或校验不通过"

stage="${BUILD}/stage-${platform}/hatchway"
rm -rf "${BUILD}/stage-${platform}"
mkdir -p "$(dirname "${stage}")"
cp -r "${ROOT}/fpk" "${stage}"
mkdir -p "${stage}/wizard"
cp "${ttyd}" "${stage}/app/bin/ttyd"
chmod 755 "${ttyd}"
[ -f "${page}" ] || make_page
python3 -I "${ROOT}/scripts/make-page.py" "${page}" "${ours}" "${stage}/app/bin/index.html" "${version}"
for s in install upgrade uninstall config; do
    for w in init callback; do
        [ -f "${stage}/cmd/${s}_${w}" ] || printf '#!/bin/bash\nexit 0\n' > "${stage}/cmd/${s}_${w}"
    done
done
chmod 755 "${stage}"/app/bin/* "${stage}"/cmd/*
cp "${ROOT}/LICENSE" "${stage}/app/LICENSE"
sed -i -E "s/^(version[[:space:]]*=).*/\1 ${version}/; s/^(platform[[:space:]]*=).*/\1 ${platform}/" "${stage}/manifest"

if [ -n "${CHANGELOG_FILE:-}" ]; then
    changelog="$(sed -nE "s/^- +//p" "${CHANGELOG_FILE}" | awk "{ printf \"%s%d. %s\", (NR > 1 ? \"<br/>\" : \"\"), NR, \$0 }")"
    [ -n "${changelog}" ] || die "更新日志是空的：${CHANGELOG_FILE}"
    case "${changelog}" in *"#"*) die "更新日志里不能有 #，manifest 会从那里截断" ;; esac
    printf "changelog             = %s\n" "${changelog}" >> "${stage}/manifest"
fi

sign=()
if [ -n "${FNPACK_KEY:-}" ] || [ -n "${FNPACK_CERT:-}" ]; then
    [ -s "${FNPACK_KEY:-}" ] && [ -s "${FNPACK_CERT:-}" ] || die "签名需要 FNPACK_KEY（私钥文件）和 FNPACK_CERT（证书文件）"
    sign=(--key "${FNPACK_KEY}" --cert "${FNPACK_CERT}")
elif "${FNPACK}" build --help 2>&1 | grep -q -- --nosign; then
    sign=(--nosign)
fi
# fnpack 失败时退出码也可能是 0，靠产物判断
(cd "$(dirname "${stage}")" && "${FNPACK}" build -d hatchway "${sign[@]}")
out="$(find "$(dirname "${stage}")" -maxdepth 1 -name '*.fpk' | head -n 1)"
[ -n "${out}" ] || die "fnpack 没有生成 fpk"
if [ "${sign[0]:-}" = --key ]; then
    tar -tzf "${out}" | grep "META-INF/signature\.json$" >/dev/null || die "安装包没有签上名"
fi
mv "${out}" "${BUILD}/hatchway_${version}_${platform}.fpk"
echo "生成：${BUILD}/hatchway_${version}_${platform}.fpk"

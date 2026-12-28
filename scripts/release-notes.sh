#!/usr/bin/env bash
set -euo pipefail

tag="${1:?用法：release-notes.sh <tag>}"
written="$(cd "$(dirname "$0")" && pwd)/release-notes/${tag}.md"
if [ -f "${written}" ]; then
    cat "${written}"
    exit 0
fi

previous="$(git describe --tags --abbrev=0 --match "v*" "${tag}^" 2>/dev/null || true)"
git log --no-merges --reverse --pretty=%s "${previous:+${previous}..}${tag}" |
    sed -nE \
        -e "s/^feat(\([^)]*\))?!?: */- 新增：/p" \
        -e "s/^fix(\([^)]*\))?!?: */- 修复：/p" \
        -e "s/^(refactor|perf|style)(\([^)]*\))?!?: */- 改进：/p"

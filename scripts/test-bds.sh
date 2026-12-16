#!/usr/bin/env bash
# petting-animals の BDS 結合テスト。
# テストワールドは "MiniIndustry Test" から初回だけ複製し、
# アドオンのロード・JSON・パーティクル ID を検証します。
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
bds="$root/bds"
project="$root/petting-animals"
work="${TMPDIR:-/tmp/opencode}/petting-animals-bds-test"
backup="$work/server.properties"
screen_log="$work/bds.log"

rm -rf "$work"
mkdir -p "$work"
cp "$bds/server.properties" "$backup"

cleanup() {
  screen -S bds_pa -X quit >/dev/null 2>&1 || true
  if [[ -f "$backup" ]]; then
    cp "$backup" "$bds/server.properties"
  fi
}
trap cleanup EXIT

fail() {
  echo "FAIL: $*" >&2
  if [[ -f "$screen_log" ]]; then
    echo "--- last 80 log lines ---" >&2
    tail -80 "$screen_log" >&2 || true
  fi
  exit 1
}

send() {
  screen -S bds_pa -X stuff "$1
"
}

if pgrep -x bedrock_server >/dev/null; then
  echo "BDS が既に起動しています。テストする場合は停止してから再実行してください。" >&2
  exit 2
fi

echo "==> テストワールドを準備"
test_world_name="Petting Animals BDS"
test_world_dir="$bds/worlds/$test_world_name"
source_world_dir="$bds/worlds/MiniIndustry Test"
if [[ ! -d "$test_world_dir" ]]; then
  if [[ ! -d "$source_world_dir" ]]; then
    fail "テスト元ワールド '$source_world_dir' がありません"
  fi
  cp -a "$source_world_dir" "$test_world_dir"
fi
sed -i "s/^level-name=.*/level-name=$test_world_name/" "$bds/server.properties"

echo "==> ビルド / インストール"
(cd "$project" && npm run build >/dev/null)
node "$root/tools/install-addon.mjs" petting-animals >/dev/null

echo "==> BDS 起動"
screen -dmS bds_pa -L -Logfile "$screen_log" \
  bash -c "cd '$bds'; export LD_LIBRARY_PATH='$bds'; ./bedrock_server"

for _ in $(seq 1 45); do
  if [[ -f "$screen_log" ]] && grep -q "\[petting-animals\] loaded" "$screen_log"; then
    break
  fi
  sleep 1
done
sleep 1
grep -q "\[petting-animals\] loaded" "$screen_log" ||
  fail "petting-animals がロードされませんでした"

echo "==> パーティクル ID とエンティティ生成を確認"
send "summon cow 0 104 0"
send "particle minecraft:heart_particle 0 104 0"
send "particle minecraft:villager_happy 0 104 0"
sleep 3

if grep -Eiq "unknown particle|no particle|failed to execute|unknown command" "$screen_log"; then
  fail "パーティクルまたはコマンドでエラーが出ています"
fi

echo "==> スクリプト/JSON エラーがない"
if grep -Eq "\[Json\]|\[Scripting\]\[error\]|\[Scripting\]\[warning\]|Failed to load resource|Unknown item" "$screen_log"; then
  grep -E "\[Json\]|\[Scripting\]\[error\]|\[Scripting\]\[warning\]|Failed to load resource|Unknown item" "$screen_log" >&2 || true
  fail "Scripting/Json/resource error/warning が出ています"
fi

echo "BDS integration test: PASSED"

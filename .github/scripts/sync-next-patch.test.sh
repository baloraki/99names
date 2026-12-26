#!/usr/bin/env bash
set -euo pipefail

sync_script=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/sync-next-patch.sh
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
remote="$tmp/remote.git"
repo="$tmp/seed"
peer="$tmp/peer"

git init --quiet --bare --initial-branch=main "$remote"
git init --quiet --initial-branch=main "$repo"
git -C "$repo" config user.name 'Branch Sync Fixture'
git -C "$repo" config user.email 'branch-sync@example.invalid'
git -C "$repo" remote add origin "$remote"

commit_file() {
  local checkout=$1 name=$2 value=$3
  printf '%s\n' "$value" > "$checkout/$name"
  git -C "$checkout" add "$name"
  git -C "$checkout" commit --quiet -m "$value"
}

remote_oid() {
  git --git-dir="$remote" rev-parse "refs/heads/$1"
}

assert_ref() {
  local ref=$1 expected=$2
  [[ "$(remote_oid "$ref")" == "$expected" ]] || {
    echo "Unexpected $ref ref; expected $expected" >&2
    exit 1
  }
}

sync() {
  (cd "$repo" && bash "$sync_script")
}

commit_file "$repo" content initial
git -C "$repo" push --quiet origin HEAD:refs/heads/main HEAD:refs/heads/next-patch

# Identical contents but differing commits must not move the preview ref.
original=$(remote_oid next-patch)
git -C "$repo" commit --quiet --allow-empty -m 'same tree merge-like commit'
git -C "$repo" push --quiet origin main
[[ "$(remote_oid main)" != "$original" ]]
sync
assert_ref next-patch "$original"
echo 'PASS: identical tree skipped'

commit_file "$repo" content 'main changed'
git -C "$repo" push --quiet origin main
sync
assert_ref next-patch "$(remote_oid main)"
echo 'PASS: real fast-forward'

# A preview-only commit must survive both ahead and diverged main.
git clone --quiet --branch next-patch "$remote" "$peer"
git -C "$peer" config user.name 'Concurrent Fixture'
git -C "$peer" config user.email 'concurrent@example.invalid'
commit_file "$peer" preview 'preview-only work'
git -C "$peer" push --quiet origin next-patch
ahead=$(remote_oid next-patch)
sync
assert_ref next-patch "$ahead"
echo 'PASS: ahead branch preserved'

commit_file "$repo" main-only 'diverging main work'
git -C "$repo" push --quiet origin main
sync
assert_ref next-patch "$ahead"
echo 'PASS: diverged branch preserved'

git -C "$repo" push --quiet origin :refs/heads/next-patch
sync
assert_ref next-patch "$(remote_oid main)"
echo 'PASS: missing branch recreated'

# Add real main work and let a separate checkout push a competing commit
# from the shared parent while sync's ordinary push is in progress.
git -C "$peer" fetch --quiet origin next-patch
git -C "$peer" reset --quiet --hard origin/next-patch
commit_file "$peer" concurrent 'concurrent preview work'
concurrent=$(git -C "$peer" rev-parse HEAD)
commit_file "$repo" main-only 'new main change'
git -C "$repo" push --quiet origin main

export BRANCH_SYNC_PEER="$peer"
cat > "$repo/.git/hooks/pre-push" <<'HOOK'
#!/usr/bin/env bash
set -euo pipefail
git -C "$BRANCH_SYNC_PEER" push --quiet origin HEAD:refs/heads/next-patch
HOOK
chmod +x "$repo/.git/hooks/pre-push"
if sync; then
  echo 'Expected non-fast-forward race to reject the sync push' >&2
  exit 1
fi
assert_ref next-patch "$concurrent"
echo 'PASS: concurrent update preserved (ordinary push rejected)'

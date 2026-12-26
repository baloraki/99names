#!/usr/bin/env bash
set -euo pipefail

main_ref=refs/heads/main
patch_ref=refs/heads/next-patch

# Snapshot the current remote main, not the event's possibly superseded SHA.
git fetch --no-tags origin "$main_ref"
main_oid=$(git rev-parse FETCH_HEAD)

# Distinguish a missing branch (ls-remote exit 2) from network/auth failures.
if git ls-remote --exit-code --heads origin "$patch_ref" >/dev/null; then
  # A deletion between discovery and fetch fails safely; do not infer absence
  # from a failed fetch or overwrite a concurrently recreated branch.
  git fetch --no-tags origin "$patch_ref"
  patch_oid=$(git rev-parse FETCH_HEAD)
else
  status=$?
  if [[ "$status" -ne 2 ]]; then
    echo "::error::Could not determine whether next-patch exists."
    exit "$status"
  fi
  echo "next-patch is missing; recreating from current main."
  git push origin "$main_oid:$patch_ref"
  exit 0
fi

# A merge commit can have the same content as the already deployed preview.
# Moving its ref would start a redundant preview build without changing code.
main_tree=$(git rev-parse "$main_oid^{tree}")
patch_tree=$(git rev-parse "$patch_oid^{tree}")
if [[ "$main_tree" == "$patch_tree" ]]; then
  echo "::notice::next-patch and main have identical trees; skipped push."
  exit 0
fi

if ! git merge-base --is-ancestor "$patch_oid" "$main_oid"; then
  echo "::notice::next-patch is ahead of or diverged from main; preserving its commits."
  exit 0
fi

# Ordinary push (no force and no ref reset). Git rejects a concurrent update
# that is not an ancestor of this commit; never retry with force.
echo "Fast-forwarding next-patch to current main."
git push origin "$main_oid:$patch_ref"

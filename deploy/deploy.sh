#!/usr/bin/env bash
#
# Pull the published site onto the host that serves vortexfps.org.
#
# Run by vortex-website-deploy.service, on the timer beside it. Idempotent and
# cheap: a fetch with nothing new exits before touching the working tree, so the
# common case costs one HTTPS request and no disk write.
#
set -euo pipefail

REPO="${REPO:-/srv/www/vortexfps-repo}"
BRANCH="${BRANCH:-main}"

cd "$REPO"

# Never deploy a tree someone edited in place. The checkout is a deploy artifact,
# not a workspace; a local edit here would be silently destroyed by the reset
# below, so stop and let a human look instead.
if ! git diff --quiet HEAD -- || [ -n "$(git status --porcelain --untracked-files=normal)" ]; then
  echo "working tree is dirty — refusing to deploy. Inspect $REPO, then commit or discard." >&2
  exit 1
fi

git fetch --prune --quiet origin "$BRANCH"

local_sha=$(git rev-parse HEAD)
remote_sha=$(git rev-parse "origin/$BRANCH")

if [ "$local_sha" = "$remote_sha" ]; then
  exit 0
fi

echo "deploying ${local_sha:0:7} -> ${remote_sha:0:7}"
git reset --hard --quiet "origin/$BRANCH"

git --no-pager log -1 --format='now serving %h %s' "$remote_sha"

#!/usr/bin/env bash
set -euo pipefail

# Build, then sync to the bucket.
readonly BUCKET="${1:-example-site}"

deploy() {
  local dir="$1"
  if [[ ! -d "$dir" ]]; then
    echo "missing: $dir" >&2
    return 1
  fi
  aws s3 sync "$dir" "s3://$BUCKET" --delete | tee deploy.log
}

npm run build && deploy dist

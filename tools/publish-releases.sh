#!/usr/bin/env bash
# Publishes every version in dist/ that has no release on GitHub yet, oldest first. The notes
# are the message of the commit it came with. Run it from a full clone of main, signed in with gh,
# or press Run workflow under Actions > Publish releases.
set -uo pipefail
repo=${GITHUB_REPOSITORY:-nickcst/Youtube-Music-LG-WebOS}
folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT
footer="Unofficial; not affiliated with Google or LG. To install, follow the [README](https://github.com/$repo/blob/main/README.md#install) with the \`.ipk\` below."

released=$(gh api --paginate "repos/$repo/releases?per_page=100" --jq '.[].tag_name') || { echo "Can't read the releases"; exit 1; }

# Each version with the last commit that added or changed its package.
versions=$(git log --no-renames --diff-filter=AM --format='commit %H' --name-only HEAD -- 'dist/*.ipk' |
  awk '/^commit / { commit = $2; next }
    match($0, /_[0-9]+\.[0-9]+\.[0-9]+_all\.ipk$/) { version = substr($0, RSTART + 1, RLENGTH - 9); if (!(version in seen)) { seen[version] = 1; print version, commit, $0 } }' |
  sort -V)
newest=$(echo "$versions" | tail -1 | cut -d' ' -f1)
failed=0

while read -r version commit file; do
  if grep -qx "v$version" <<< "$released"; then echo "$version is there already"; continue; fi
  package="$folder/$(basename "$file")"
  git show "$commit:$file" > "$package" || { failed=1; continue; }
  git log -1 --format=%B "$commit" | grep -viE '^(co-authored-by|claude-session):' > "$folder/notes"
  printf '\n%s\n' "$footer" >> "$folder/notes"
  latest=false
  [ "$version" = "$newest" ] && latest=true
  create() { gh release create "v$version" "$package" --repo "$repo" --target "$1" --title "$version" --notes-file "$folder/notes" --latest=$latest < /dev/null; }
  # GitHub may not let a workflow tag an older commit, so then it's the newest one.
  if create "$commit" || { echo "Trying $version again on main"; printf '\nBuilt from %s.\n' "$commit" >> "$folder/notes"; create main; }; then
    echo "Published $version"
  else
    echo "Could not publish $version"
    failed=1
  fi
  sleep "${PAUSE:-2}"
done <<< "$versions"
exit $failed

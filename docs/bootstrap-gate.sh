#!/usr/bin/env bash
# bootstrap-gate.sh — ONE-TIME HUMAN-ONLY SETUP
set -euo pipefail
REPO="${1:-rikirinjani/somnium-engine}"
HUMAN_ID="${2:-129859326}"
gh variable set TYPECHECK_COMMAND --body "npm run check" -R "$REPO"
gh variable set ACCEPTANCE_HUMAN_IDS --body "$HUMAN_ID" -R "$REPO"
BODY="{\"reviewers\":[{\"type\":\"User\",\"id\":$HUMAN_ID}],\"prevent_self_review\":true}"
gh api -X PUT "repos/$REPO/environments/change-acceptance" --data "$BODY"
echo "Bootstrap complete. Add second human reviewer manually."

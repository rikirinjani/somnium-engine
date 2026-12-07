# Privilege Separation Design (v1.0)
## Problem
Bootstrap uses owner's gh credentials; agent that runs gate also controls gate config.

## Design: Bot-token + Human-operator split
| Role | Scope | Can | Cannot |
|---|---|---|---|
| Orchestrator | repo read + workflow read | clone, run gates, mint evidence, open PRs | create envs, set vars, change protection |
| Human operator | full admin | bootstrap, approve deployments | daily orchestration |
| CI runner | contents: read | execute verify-change, upload artifacts | modify config |

## Workflow
1. **Bootstrap (human-only):** run `scripts/bootstrap-gate.sh owner/repo HUMAN_ID`
2. **Daily (agent):** runs with read-scoped token; evidence minted externally
3. **Approval (human):** reviews PR in UI, approves deployment

## Concrete next steps
1. Create fine-grained GitHub token: contents:read, pull_requests:write, workflows:read
2. Store in Actions secret AGENT_TOKEN
3. Update verify-change workflow to use ${{ secrets.AGENT_TOKEN }} for evidence checkout
4. Document in docs/PRIVILEGE-SEPARATION.md

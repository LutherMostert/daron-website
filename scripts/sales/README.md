# Private sales follow-up

Run from the project root in PowerShell with Node 22. This is a staff CLI. It has no public page and sends no emails. By default it uses five fictional records in memory. A saved ledger is private JSON. Keep it on an access-controlled device outside the site, source control and shared folders. Use team codes only.

## Try the workflow offline

```powershell
$tool = "scripts/sales/follow-up.mjs"
node $tool
$dir = Join-Path $env:LOCALAPPDATA "DaronSales"
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$file = Join-Path $dir "demo.json"
node $tool demo --ledger $file
node $tool report --ledger $file --exceptions
$ref = (Get-Content -Raw -LiteralPath $file | ConvertFrom-Json).rows[1].reference
$due = (Get-Date).AddHours(4).ToString("o").Substring(0,19) + (Get-Date).ToString("zzz")
node $tool set --ledger $file --ref $ref --owner desk2 --due $due
node $tool set --ledger $file --ref $ref --reply now --stage working
node $tool set --ledger $file --ref $ref --stage quoted
node $tool report --ledger $file --queue technical --source form
```

Run `demo` once per new file. Use `report` to reopen it. To review an actual request, match its full reference to the verified operations record. Record the first human response only when supported. An automated receipt does not count. Use an explicit timestamp such as `2026-12-15T08:30+02:00` for a past response. Reports display UTC. `--due clear` removes a deadline. `--owner unassigned` reopens assignment. Stages are `new`, `working`, `quoted`, `won`, `lost`. Mark quoted before won to retain both counts. Quote and close dates record when the stage was set.

Combine report filters `--overdue`, `--unassigned`, `--exceptions`, `--stage`, `--owner`, `--queue`, `--source` and `--alert`. Queue is commercial, technical or unknown. Source is form, port, assistant, chat, resource or a recognised campaign slug. Overdue and unassigned counts apply to open records. Mean reply minutes uses recorded first responses only.

## Optional authorised refresh

With an approved HTTPS endpoint and read-only credential in the process environment, use a separate ledger. The CLI reads `KV_REST_API_URL` / `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`. It never loads an environment file. No other command accesses Redis.

```powershell
$live = Join-Path $dir "sales.json"
node $tool sync --live --ledger $live --days 30
node $tool report --ledger $live --unassigned
```

Only ZCOUNT, ZRANGE and EVAL_RO with GET are used. The server projects reference metadata and provider status before returning data. No contact details, messages, IPs, files or provider IDs are exported. If EVAL_RO is unavailable, the tool fails closed. Changes stay in the local ledger and survive refreshes. Use one authoritative copy. Retire it under your retention policy. Local rows have no automatic expiry.

Review scan dates and counts before using totals. The window spans 1–180 days and reads up to 5,000 indexed leads. Partial reads return code 2 and preserve earlier rows. Errors return 1. Rows outside the latest scan remain flagged stale and **included** in totals. Empty coverage cannot establish zero enquiries. Email-only requests are outside the index. Alert `accepted` means at least one operations provider accepted the notification. Delivery still needs verification. Exceptions include `failed` and missing receipts (`unknown`). Chat and resource forms without receipts are reported separately as `untracked`.

Run `node --test scripts/sales/follow-up.test.mjs` for offline checks.

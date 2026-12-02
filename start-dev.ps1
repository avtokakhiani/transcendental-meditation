param([string]$NodeDirectory = $env:LEARNTM_NODE_DIR)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

# Select a verified portable runtime for this process only. Global Node and PATH
# are deliberately left alone; never select a partially extracted installation.
$requiredNode = (Get-Content -LiteralPath '.node-version' -Raw).Trim()
if (-not $NodeDirectory) {
    $NodeDirectory = Join-Path $env:LOCALAPPDATA "learnTM\runtimes\node-v$requiredNode-win-x64"
}
if (Test-Path -LiteralPath (Join-Path $NodeDirectory 'node.exe')) {
    $env:Path = $NodeDirectory + ';' + $env:Path
}
if ((& node.exe --version) -ne "v$requiredNode") {
    throw "Use -NodeDirectory with a verified Node $requiredNode installation. Global Node need not change."
}

if (-not (Get-Command pnpm.cmd -ErrorAction SilentlyContinue)) {
    throw 'Use the Node.js version in .node-version and enable pnpm with: corepack enable'
}
if (-not (Test-Path -LiteralPath 'apps/web/.env')) {
    throw 'Create apps/web/.env using .env.example before starting.'
}

# Keep existing database and media; administrator initialization is an explicit action.
docker compose up -d --wait --wait-timeout 240 sqlserver azurite
if ($LASTEXITCODE -ne 0) { throw 'Could not start local dependencies. Check Docker Desktop.' }
docker compose stop web
if ($LASTEXITCODE -ne 0) { throw 'Could not stop the production web container.' }

pnpm.cmd --filter @tm/web prisma:generate
if ($LASTEXITCODE -ne 0) { throw 'Prisma client generation failed.' }

pnpm.cmd dev
exit $LASTEXITCODE

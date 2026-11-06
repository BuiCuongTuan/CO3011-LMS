param(
    [string]$PostgresImage = 'postgres:16-alpine',
    [switch]$AllowSchemaCompatibility
)

$ErrorActionPreference = 'Stop'
$runnerFile = Join-Path $PSScriptRoot 'run-postgres-tests.mjs'
$runnerArgs = @('--image', $PostgresImage)
if ($AllowSchemaCompatibility) {
    $runnerArgs += '--allow-schema-compatibility'
}

# Preserve the old PowerShell entry point while npm uses the portable Node runner.
node $runnerFile @runnerArgs
if ($LASTEXITCODE -ne 0) { throw 'Quiz integration tests failed.' }

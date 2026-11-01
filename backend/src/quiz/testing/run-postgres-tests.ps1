param(
    [string]$PostgresImage = 'postgres:16-alpine',
    [switch]$AllowSchemaCompatibility
)

$ErrorActionPreference = 'Stop'
$composeFile = Join-Path $PSScriptRoot 'compose.yaml'
$backendDirectory = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../..'))
$previousTestUrl = $env:QUIZ_TEST_DATABASE_URL
$previousImage = $env:QUIZ_POSTGRES_IMAGE
$previousCompatibility = $env:QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY
$containerStarted = $false

Push-Location -LiteralPath $backendDirectory
try {
    $env:QUIZ_POSTGRES_IMAGE = $PostgresImage
    $containerStarted = $true
    docker compose -f $composeFile up -d --wait --wait-timeout 120
    if ($LASTEXITCODE -ne 0) { throw 'Cannot start quiz test PostgreSQL.' }

    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }

    # Dedicated localhost-only test database, independent of backend/.env.
    $env:QUIZ_TEST_DATABASE_URL = 'postgresql://quiz_test:quiz_test_only@127.0.0.1:55432/lms_quiz_test'
    if ($AllowSchemaCompatibility) {
        $env:QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY = '1'
    }
    else {
        $env:QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY = $null
    }
    node --test --test-concurrency=1 dist/quiz/quiz-dto.test.js dist/quiz/quiz-grading.test.js dist/quiz/quiz-repository.test.js dist/quiz/quiz-http.test.js dist/quiz/quiz-postgres.test.js dist/quiz/quiz-schema.test.js dist/quiz/quiz-upgrade-e2e.test.js dist/auth.test.js
    if ($LASTEXITCODE -ne 0) { throw 'Quiz test suite failed.' }
}
finally {
    $env:QUIZ_TEST_DATABASE_URL = $previousTestUrl
    $env:QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY = $previousCompatibility
    if ($containerStarted) {
        docker compose -f $composeFile down
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Could not remove the quiz test container; run docker compose down with this compose file.' }
    }
    $env:QUIZ_POSTGRES_IMAGE = $previousImage
    Pop-Location
}

$ErrorActionPreference = 'Stop'
if ([string]::IsNullOrWhiteSpace($env:CLIPRELAY_API_KEY)) { throw 'Set CLIPRELAY_API_KEY.' }
$model = 'claude-sonnet-5-5'
$settings = @{
    ANTHROPIC_BASE_URL = 'https://cliprelayai.com'
    ANTHROPIC_AUTH_TOKEN = $env:CLIPRELAY_API_KEY
    ANTHROPIC_API_KEY = $null
    DISABLE_PROMPT_CACHING = $null
    DISABLE_PROMPT_CACHING_SONNET = $null
    ANTHROPIC_MODEL = $model
    ANTHROPIC_DEFAULT_HAIKU_MODEL = $model
    ANTHROPIC_DEFAULT_SONNET_MODEL = $model
    ANTHROPIC_DEFAULT_OPUS_MODEL = $model
    CLAUDE_CODE_SUBAGENT_MODEL = $model
}
$prior = @{}
try {
    foreach ($name in $settings.Keys) {
        $prior[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
        if ($null -eq $settings[$name]) {
            Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
        } else {
            [Environment]::SetEnvironmentVariable($name, $settings[$name], 'Process')
        }
    }
    & claude --model $model @args
    $result = $LASTEXITCODE
} finally {
    foreach ($name in $prior.Keys) {
        if ($null -eq $prior[$name]) {
            Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
        } else {
            [Environment]::SetEnvironmentVariable($name, $prior[$name], 'Process')
        }
    }
}
exit $result

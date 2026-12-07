# Claude Code setup with native Messages and prompt caching

**TL;DR** — Setup and monthly access cost **$0**. Sonnet 5.5 usage per million tokens is **$0.700 input, $0.035 cache read, $0.875 cache write and $3.500 output**. The catalog comparison rates are $2, $0.10, $2.50 and $10. A cache hit costs 5% of the ordinary input rate.

## Quickstart

Install Claude Code and set the key as described below. Start a session in Bash or PowerShell using one command.

```bash
bash setup.sh
```

```powershell
.\setup.ps1
```

The launchers configure the child session's native Messages base URL, bearer authentication and Sonnet model. They also map the common model aliases to Sonnet and enable the default prompt caching behavior for that session. Add Claude Code arguments after the script name. [Claude Code model configuration](https://code.claude.com/docs/en/model-config)

## Environment

For paid calls, create a ClipRelay API key and load it into the process running the client. In Bash, read it without echo or shell history.

```bash
read -rsp "ClipRelay API key: " CLIPRELAY_API_KEY && export CLIPRELAY_API_KEY
printf "\n"
```

In PowerShell 7, use the following in the same session.

```powershell
$env:CLIPRELAY_API_KEY = Read-Host 'ClipRelay API key' -MaskInput
```

## Prompt caching

Use Node.js 20+ for the optional cache demo. Review the offline preview first. The second command sends two billable requests with an identical long system prefix, an ephemeral cache breakpoint and different short questions.

```bash
node cache-demo.mjs
node cache-demo.mjs --submit
```

Inspect `usage.cache_creation_input_tokens` and `usage.cache_read_input_tokens`. A positive read count confirms reuse. The script prints each request's usage and estimated cost using the four separate billing categories. A cache miss can occur when the prefix changes, the entry expires or routing changes.

## API and MCP

This Bash request makes one billable call using model `claude-sonnet-5-5`.

```bash
curl -fsS https://cliprelayai.com/v1/messages \
  -H "Authorization: Bearer $CLIPRELAY_API_KEY" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -d '{"model":"claude-sonnet-5-5","max_tokens":64,"system":[{"type":"text","text":"Answer briefly.","cache_control":{"type":"ephemeral"}}],"messages":[{"role":"user","content":"Describe prompt caching in one sentence."}]}'
```

Connect an MCP client to `https://cliprelayai.com/mcp` using Streamable HTTP and the same bearer header. In an initialized session, pass these parameters to `tools/call` to look up the text model rates. Send conversations through the native Messages endpoint.

```json
{
  "name": "list_models",
  "arguments": {
    "type": "text"
  }
}
```

## FAQ

**Why does the launcher use a URL without /v1?** Claude Code appends `/v1/messages` itself. The native base is `https://cliprelayai.com`. Raw HTTP clients use the full endpoint.

**Does a short example guarantee a cache hit?** Cacheable prefixes must meet the provider's model-specific minimum. Use the longer demo and read the returned usage counters to see what was billed.

## Pricing sources and license

The bundled retail snapshot is dated December 7, 2026. Estimates are in USD. Check current rates before a production run. [Pricing snapshot](pricing.json) · [ClipRelay pricing](https://cliprelayai.com/pricing) · [API reference](https://cliprelayai.com/openapi.json)

The starter code is available under the [MIT License](LICENSE).

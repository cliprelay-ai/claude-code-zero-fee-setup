import { readFile } from 'node:fs/promises';

const { model, retail } = JSON.parse(await readFile(new URL('./pricing.json', import.meta.url)));
const live = process.argv.slice(2);
if (live.length && (live.length !== 1 || live[0] !== '--submit')) throw Error('Use --submit to send two requests.');
const rules = Array.from({ length: 400 }, (_, i) =>
  'Product ' + (i + 1) + ' requires a matte finish, a square crop and a neutral backdrop.').join('\n');
const system = [{ type: 'text', text: rules, cache_control: { type: 'ephemeral' } }];
if (!live.length) {
  console.log('Offline preview. Two requests reuse the same ' + rules.length + '-character prefix.');
  console.table(retail);
} else {
  const key = process.env.CLIPRELAY_API_KEY;
  if (!key?.trim()) throw Error('Set CLIPRELAY_API_KEY.');
  for (const product of [7, 42]) {
    const response = await fetch('https://cliprelayai.com/v1/messages', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(120000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 64, system,
        messages: [{ role: 'user', content: 'Summarize the requirements for product ' + product + '.' }] })
    });
    if (!response.ok) throw Error('Messages API returned HTTP ' + response.status);
    const { usage } = await response.json();
    if (!usage) throw Error('Missing token usage.');
    const counts = [usage.input_tokens, usage.cache_read_input_tokens, usage.cache_creation_input_tokens, usage.output_tokens];
    const factors = [retail.input, retail.cachedInput, retail.cacheWrite, retail.output];
    const cost = counts.reduce((sum, n, i) => sum + (n ?? 0) * factors[i], 0) / 1e6;
    console.log(JSON.stringify({ product, usage, estimated_usd: cost.toFixed(8) }));
  }
}

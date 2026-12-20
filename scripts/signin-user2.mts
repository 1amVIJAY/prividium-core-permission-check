import { createPrividiumSiweChain } from './src/siwe.ts';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

const key = generatePrivateKey();
const account = privateKeyToAccount(key);
writeFileSync(`${homedir()}/prividium-secrets/test-wallet2-key.txt`, key + '\n', { mode: 0o600 });
console.log('time:', new Date().toISOString());
console.log('wallet 2:', account.address, '(not in CRYPTO_NATIVE_ADMIN_WALLETS)');

const p = createPrividiumSiweChain({
  account,
  chain: { id: 506, name: 'Local Prividium Core test' } as any,
  prividiumApiBaseUrl: 'http://localhost:8000',
  domain: 'localhost:3000'
});
try {
  await p.authorize();
  console.log('authorize: ok');
  console.log(JSON.stringify(await p.fetchUser(), null, 2));
} catch (e) {
  console.log('authorize failed:', e instanceof Error ? e.message : String(e));
}

import { createPrividiumSiweChain } from './src/siwe.ts';
import { privateKeyToAccount } from 'viem/accounts';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const key = readFileSync(`${homedir()}/prividium-secrets/test-wallet-key.txt`, 'utf8').trim() as `0x${string}`;
const account = privateKeyToAccount(key);

const prividium = createPrividiumSiweChain({
  account,
  chain: { id: 506, name: 'Local Prividium Core test' } as any,
  prividiumApiBaseUrl: 'http://localhost:8000',
  domain: 'localhost:3000'
});

console.log('time:', new Date().toISOString());
console.log('wallet:', prividium.address);
await prividium.authorize();
console.log('authorize: ok');
const user = await prividium.fetchUser();
console.log(JSON.stringify(user, null, 2));

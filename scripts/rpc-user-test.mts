import { createPrividiumSiweChain } from './src/siwe.ts';
import { privateKeyToAccount } from 'viem/accounts';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const key = readFileSync(`${homedir()}/prividium-secrets/test-wallet2-key.txt`, 'utf8').trim() as `0x${string}`;
const account = privateKeyToAccount(key);
const p = createPrividiumSiweChain({
  account,
  chain: { id: 506, name: 'Local Prividium Core test' } as any,
  prividiumApiBaseUrl: 'http://localhost:8000',
  domain: 'localhost:3000'
});
console.log('time:', new Date().toISOString());
await p.authorize();
const me: any = await p.fetchUser();
console.log('signed in as:', p.address, 'roles:', me.roles.map((r: any) => r.roleName).join(','));

const headers = { 'Content-Type': 'application/json', ...(p.getAuthHeaders() ?? {}) };
const calls = [
  { label: 'own address (wallet 2)', method: 'eth_getBalance', params: [p.address, 'latest'] },
  { label: 'admin test wallet address', method: 'eth_getBalance', params: ['0x5188901216DBAe4f838db75B27c3E82dacD63d1b', 'latest'] },
  { label: 'other address 0x13a8...3133262', method: 'eth_getBalance', params: ['0x13a84AA3a6A6C3ED84D81bA97e657dF2f7133262', 'latest'] },
  { label: 'other address 0x...0001', method: 'eth_getBalance', params: ['0x0000000000000000000000000000000000000001', 'latest'] },
  { label: 'control: eth_chainId', method: 'eth_chainId', params: [] }
];
let id = 1;
for (const c of calls) {
  const body = JSON.stringify({ jsonrpc: '2.0', id: id++, method: c.method, params: c.params });
  const res = await fetch('http://localhost:8000/rpc', { method: 'POST', headers, body });
  console.log(`--- ${c.label}`);
  console.log('request:', body);
  console.log('http status:', res.status);
  console.log('response:', await res.text());
}

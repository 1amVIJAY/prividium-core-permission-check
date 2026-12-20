import { createPrividiumSiweChain } from './src/siwe.ts';
import { privateKeyToAccount } from 'viem/accounts';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const read = (f: string) => readFileSync(`${homedir()}/prividium-secrets/${f}`, 'utf8').trim() as `0x${string}`;
const admin = privateKeyToAccount(read('test-wallet-key.txt'));
const wallet2 = privateKeyToAccount(read('test-wallet2-key.txt'));

const p = createPrividiumSiweChain({
  account: admin,
  chain: { id: 506, name: 'Local Prividium Core test' } as any,
  prividiumApiBaseUrl: 'http://localhost:8000',
  domain: 'localhost:3000'
});
console.log('time:', new Date().toISOString());
await p.authorize();
const h = { 'Content-Type': 'application/json', ...(p.getAuthHeaders() ?? {}) };

const rolesRes = await fetch('http://localhost:8000/api/roles', { headers: h });
const rolesText = await rolesRes.text();
console.log('GET /api/roles status:', rolesRes.status);
console.log(rolesText.slice(0, 700));

let roleId: string | undefined;
try {
  const parsed = JSON.parse(rolesText);
  const list = Array.isArray(parsed) ? parsed : (parsed.items ?? parsed.data ?? parsed.roles ?? []);
  roleId = list.find((r: any) => r.roleName === 'user')?.id;
} catch {}
console.log('user role id:', roleId);
if (!roleId) throw new Error('could not find the role named user; paste the roles output above');

const body = JSON.stringify({ displayName: 'Ordinary test user', roles: [roleId], wallets: [wallet2.address] });
console.log('POST /api/users body:', body);
const res = await fetch('http://localhost:8000/api/users', { method: 'POST', headers: h, body });
console.log('status:', res.status);
console.log(await res.text());

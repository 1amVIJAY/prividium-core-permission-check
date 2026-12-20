import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
const key = generatePrivateKey();
const account = privateKeyToAccount(key);
writeFileSync(`${homedir()}/prividium-secrets/test-wallet-key.txt`, key + '\n', { mode: 0o600 });
console.log('address:', account.address);

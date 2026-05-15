import initSqlJs from 'sql.js';
import fs from 'fs';
import crypto from 'crypto';
import { execSync } from 'child_process';

// Step 1: get master key from VS Code Local State (Chromium format)
const localState = JSON.parse(fs.readFileSync('C:/Users/drell/AppData/Roaming/Code/Local State', 'utf8'));
const encKeyB64 = localState?.os_crypt?.encrypted_key;
if (!encKeyB64) throw new Error('No encrypted_key in Local State');

// The key is base64-encoded DPAPI-encrypted bytes, prefixed with "DPAPI"
const encKeyBuf = Buffer.from(encKeyB64, 'base64');
const dpapiBytes = encKeyBuf.slice(5); // strip "DPAPI" prefix (5 bytes)

// Step 2: decrypt master key with DPAPI via PowerShell
fs.writeFileSync('C:/Users/drell/AppData/Local/Temp/dpapi-key.bin', dpapiBytes);
const ps = `
Add-Type -AssemblyName System.Security
$enc = [System.IO.File]::ReadAllBytes('C:/Users/drell/AppData/Local/Temp/dpapi-key.bin')
$dec = [System.Security.Cryptography.ProtectedData]::Unprotect($enc, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
[System.IO.File]::WriteAllBytes('C:/Users/drell/AppData/Local/Temp/master-key.bin', $dec)
Write-Output "ok"
`;
const result = execSync(`powershell -Command "${ps.replace(/\n/g, ' ')}"`, { encoding: 'utf8' });
console.log('DPAPI result:', result.trim());

const masterKey = fs.readFileSync('C:/Users/drell/AppData/Local/Temp/master-key.bin');
console.log('Master key length:', masterKey.length);

// Step 3: get encrypted token from VS Code SQLite DB
const src = 'C:/Users/drell/AppData/Roaming/Code/User/globalStorage/state.vscdb';
const dst = 'C:/Users/drell/AppData/Local/Temp/vscode-state-copy.db';
fs.copyFileSync(src, dst);

const SQL = await initSqlJs();
const db = new SQL.Database(fs.readFileSync(dst));
const res = db.exec(`SELECT value FROM ItemTable WHERE key = 'secret://{"extensionId":"hostinger-official.hostinger-connector","key":"hostinger.apiToken"}'`);
const raw = JSON.parse(res[0].values[0][0]);
const encSecret = Buffer.from(raw.data); // starts with "v10"
db.close();

console.log('Encrypted secret prefix:', encSecret.slice(0, 3).toString());

// Step 4: decrypt with AES-256-GCM (Chromium v10 format: v10 + 12-byte IV + ciphertext + 16-byte tag)
const iv         = encSecret.slice(3, 15);       // 12 bytes
const ciphertext = encSecret.slice(15, encSecret.length - 16);
const tag        = encSecret.slice(encSecret.length - 16);

const decipher = crypto.createDecipheriv('aes-256-gcm', masterKey, iv);
decipher.setAuthTag(tag);
const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
console.log('\nHostinger API Token:', decrypted.toString('utf8'));

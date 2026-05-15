import initSqlJs from 'sql.js';
import fs from 'fs';
import crypto from 'crypto';

// Master key already decrypted by PowerShell
const masterKey = fs.readFileSync('C:/Users/drell/AppData/Local/Temp/master-key.bin');
console.log('Master key length:', masterKey.length);

// Get encrypted token from VS Code SQLite DB
const src = 'C:/Users/drell/AppData/Roaming/Code/User/globalStorage/state.vscdb';
const dst = 'C:/Users/drell/AppData/Local/Temp/vscode-state-copy2.db';
fs.copyFileSync(src, dst);

const SQL = await initSqlJs();
const db  = new SQL.Database(fs.readFileSync(dst));
const res = db.exec(`SELECT value FROM ItemTable WHERE key = 'secret://{"extensionId":"hostinger-official.hostinger-connector","key":"hostinger.apiToken"}'`);
const raw = JSON.parse(res[0].values[0][0]);
const encSecret = Buffer.from(raw.data);
db.close();

console.log('Prefix:', encSecret.slice(0, 3).toString());

// AES-256-GCM: v10 (3 bytes) + IV (12 bytes) + ciphertext + tag (16 bytes)
const iv         = encSecret.slice(3, 15);
const tag        = encSecret.slice(encSecret.length - 16);
const ciphertext = encSecret.slice(15, encSecret.length - 16);

const decipher = crypto.createDecipheriv('aes-256-gcm', masterKey, iv);
decipher.setAuthTag(tag);
const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
console.log('\nHostinger API Token:', decrypted.toString('utf8'));

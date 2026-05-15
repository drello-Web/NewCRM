import initSqlJs from 'sql.js';
import fs from 'fs';

const src = 'C:/Users/drell/AppData/Roaming/Code/User/globalStorage/state.vscdb';
const dst = 'C:/Users/drell/AppData/Local/Temp/vscode-state-copy.db';
fs.copyFileSync(src, dst);

const SQL = await initSqlJs();
const db = new SQL.Database(fs.readFileSync(dst));

const res = db.exec(`SELECT value FROM ItemTable WHERE key = 'secret://{"extensionId":"hostinger-official.hostinger-connector","key":"hostinger.apiToken"}'`);
if (res.length && res[0].values.length) {
  const raw = res[0].values[0][0];
  const parsed = JSON.parse(raw);
  const buf = Buffer.from(parsed.data);
  // Write raw encrypted bytes to a temp file for DPAPI decryption
  fs.writeFileSync('C:/Users/drell/AppData/Local/Temp/hostinger-enc.bin', buf);
  console.log('Encrypted bytes written, length:', buf.length);
}
db.close();

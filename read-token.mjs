import initSqlJs from 'sql.js';
import fs from 'fs';

const src = 'C:/Users/drell/AppData/Roaming/Code/User/globalStorage/state.vscdb';
const dst = 'C:/Users/drell/AppData/Local/Temp/vscode-state-copy.db';
fs.copyFileSync(src, dst);

const SQL = await initSqlJs();
const db = new SQL.Database(fs.readFileSync(dst));

const res = db.exec(`SELECT key, value FROM ItemTable WHERE key LIKE '%hostinger%' OR key LIKE '%token%' OR key LIKE '%api%' OR key LIKE '%secret%'`);
if (res.length && res[0].values.length) {
  for (const [k, v] of res[0].values) {
    console.log(`KEY: ${k}`);
    console.log(`VAL: ${String(v).substring(0, 200)}`);
    console.log('---');
  }
} else {
  console.log('No token rows found. All keys:');
  const all = db.exec(`SELECT key FROM ItemTable`);
  if (all.length) all[0].values.forEach(([k]) => console.log(k));
}
db.close();

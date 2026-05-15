import * as ftp from 'basic-ftp';
import fs from 'fs';
import path from 'path';

const LOCAL_ROOT  = 'C:/Users/drell/Downloads/SFTP/domains/mewshop.store';
const REMOTE_ROOT = '/domains/mewshop.store';
const SKIP = new Set(['node_modules', 'stderr.log', 'console.log', '.bash_history', 'tmp']);

async function uploadDir(client, localDir, remoteDir) {
  await client.ensureDir(remoteDir);
  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP.has(entry.name)) { console.log(`  skip: ${entry.name}`); continue; }
    const localPath  = path.join(localDir, entry.name);
    const remotePath = `${remoteDir}/${entry.name}`;
    if (entry.isDirectory()) {
      console.log(`dir : ${remotePath}`);
      await uploadDir(client, localPath, remotePath);
    } else {
      console.log(`up  : ${remotePath}`);
      await client.uploadFrom(localPath, remotePath);
    }
  }
}

const configs = [
  { host: 'mewshop.store',   port: 21,  secure: false, label: 'FTP plain port 21' },
  { host: '82.25.120.192',   port: 990, secure: 'implicit', label: 'FTPS implicit port 990' },
  { host: 'mewshop.store',   port: 990, secure: 'implicit', label: 'FTPS domain port 990' },
  { host: '82.25.120.192',   port: 21,  secure: true,  label: 'FTPS explicit port 21' },
];

let connected = false;
for (const cfg of configs) {
  const client = new ftp.Client(10000);
  client.ftp.verbose = false;
  try {
    console.log(`Trying: ${cfg.label} ...`);
    await client.access({ host: cfg.host, port: cfg.port, user: 'u711648685', password: 'HappyDay@666', secure: cfg.secure, secureOptions: { rejectUnauthorized: false } });
    console.log(`Connected via ${cfg.label}`);
    console.log('PWD:', await client.pwd());
    await uploadDir(client, LOCAL_ROOT, REMOTE_ROOT);
    await client.ensureDir(`${REMOTE_ROOT}/nodejs/tmp`);
    console.log('\nDeploy complete!');
    connected = true;
    client.close();
    break;
  } catch (err) {
    console.log(`  Failed: ${err.message}`);
    client.close();
  }
}
if (!connected) console.log('\nAll connection methods failed.');

openssl rand -base64 48
touch /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/tmp/restart.txt
cd /Users/dhanushbabukn/Downloads/chocolate-vulture-466133.hostingersite.com
zip -r crm-deploy.zip nodejs/   --exclude "nodejs/node_modules/*"   --exclude "nodejs/.env"
ssh -p 65002 u711648685@82.25.120.192
npm install
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
node --version
npm --version
npm install
npx prisma migrate deploy
mysql -h 127.0.0.1 -u u711648685_prod -p'Drello@666' u711648685_prod
npx prisma migrate deploy
node src/seed.js
touch tmp/restart.txt
echo 'export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
node src/seed.js
cat > /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/src/seed.js << 'EOF'
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

function cuid() {
  return 'c' + crypto.randomBytes(16).toString('hex');
}

async function main() {
  const url = new URL(process.env.DATABASE_URL);
  const conn = await mysql.createConnection({
    host:     url.hostname,
    port:     parseInt(url.port) || 3306,
    user:     url.username,
    password: url.password,
    database: url.pathname.slice(1),
  });

  const now = new Date();
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const userHash  = await bcrypt.hash('User@1234',  12);

  await conn.execute(
    `INSERT INTO users (id, name, email, password, role, userType, isActive, createdAt, updatedAt)
     VALUES (?, 'System Admin', 'admin@crm.local', ?, 'admin', 'System Admin', 1, ?, ?)
     ON DUPLICATE KEY UPDATE updatedAt = ?`,
    [cuid(), adminHash, now, now, now]
  );

  await conn.execute(
    `INSERT INTO users (id, name, email, password, role, userType, isActive, createdAt, updatedAt)
     VALUES (?, 'Sales Rep 1', 'user1@crm.local', ?, 'user', 'Sales', 1, ?, ?)
     ON DUPLICATE KEY UPDATE updatedAt = ?`,
    [cuid(), userHash, now, now, now]
  );

  console.log('Seeded successfully!');
  console.log('  Admin → admin@crm.local / Admin@1234');
  console.log('  User1 → user1@crm.local / User@1234');

  await conn.end();
}

main().catch(e => { console.error(e); process.exit(1); });
EOF

node src/seed.js
mysql -u u711648685_prod -p'Drello@666' u711648685_prod -e "SHOW VARIABLES LIKE 'socket';"
nano .env
mysql -u u711648685_prod -p'Drello@666' u711648685_prod -e "SHOW VARIABLES LIKE 'socket';"
nano .env
npm install
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
npm install
npx prisma migrate deploy
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
node -v
npm -v
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install
npx prisma migrate deploy
node src/seed.js
mysql -u u711648685_prod -k5R%2B4PVQeLZD' -h 127.0.0.1 u711648685_prod -e "SHOW TABLES;"
select * from u711648685_prod
node src/seed.js
extit
cancel
exit
node src/seed.js
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod -e "SHOW TABLES;"
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
node src/seed.js
cat /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"mysql://u711648685_prod:k5R%2B4PVQeLZD@127.0.0.1:3306/u711648685_prod\"|"   /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
grep DATABASE_URL /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
node src/seed.js
cat > /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env << 'EOF'
DATABASE_URL="mysql://u711648685_prod:k5R%2B4PVQeLZD@127.0.0.1:3306/u711648685_prod"
PORT=3000
JWT_SECRET="k3X8bHHnfLGoQU1RPxDoWhNpn/SsHikr/+7VE1/7ZT309t2ohT72HZZDLwPX+F1W"
JWT_EXPIRES_IN="8h"
NODE_ENV=production
ALLOWED_ORIGINS="https://chocolate-vulture-466133.hostingersite.com,https://www.chocolate-vulture-466133.hostingersite.com"
EOF

grep DATABASE_URL /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
node src/seed.js
cat /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
node -e "
require('dotenv').config({ path: '/home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env' });
const u = new URL(process.env.DATABASE_URL);
console.log('user:', u.username);
console.log('pass:', u.password);
console.log('host:', u.hostname);
console.log('db  :', u.pathname.slice(1));
"
node -e "
const mysql = require('mysql2/promise');
mysql.createConnection({
  host: '127.0.0.1', port: 3306,
  user: 'u711648685_prod',
  password: 'k5R+4PVQeLZD',
  database: 'u711648685_prod'
}).then(c => { console.log('CONNECTED OK'); c.end(); })
  .catch(e => console.error('FAILED:', e.message));
"
node src/seed.js
touch tmp/restart.txt
curl https://chocolate-vulture-466133.hostingersite.com/health
node src/set-admin.js
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod   -e "SELECT email, role, isActive FROM users;"
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod << 'SQL'
INSERT INTO users (id, name, email, password, role, userType, isActive, createdAt, updatedAt)
VALUES (
  'cadmin0000000000000000000000000001',
  'System Admin',
  'admin@crm.local',
  '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin',
  'System Admin',
  1,
  NOW(),
  NOW()
)
ON DUPLICATE KEY UPDATE updatedAt = NOW();
SQL

mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod   -e "SELECT email, role, isActive FROM users;"
touch /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/tmp/restart.txt
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod   -e "SELECT id, email, role, isActive, LEFT(password,20) as pw_start FROM users;"
curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST   https://chocolate-vulture-466133.hostingersite.com/api/auth/login   -H "Content-Type: application/json"   -d '{"email":"admin@crm.local","password":"Admin@1234"}'
tail -30 /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/console.log
curl -s https://chocolate-vulture-466133.hostingersite.com/health
HASH=$(node -e "require('bcryptjs').hash('Admin@1234', 12).then(h => process.stdout.write(h))")
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod   -e "UPDATE users SET password='$HASH', updatedAt=NOW() WHERE email='admin@crm.local';"
echo "Done. Hash used: $HASH"
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod   -e "SELECT email, LEFT(password,20) as pw_start FROM users WHERE email='admin@crm.local';"
touch /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/tmp/restart.txt
mysql -u u711648685_prod -p'k5R+4PVQeLZD' -h 127.0.0.1 u711648685_prod   -e "SELECT email, password FROM users WHERE email='admin@crm.local';"
node -e "
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
(async () => {
  const conn = await mysql.createConnection({
    host: '127.0.0.1', port: 3306,
    user: 'u711648685_prod',
    password: 'k5R+4PVQeLZD',
    database: 'u711648685_prod'
  });
  const hash = await bcrypt.hash('Admin@1234', 12);
  await conn.execute(
    'UPDATE users SET password=?, updatedAt=NOW() WHERE email=?',
    [hash, 'admin@crm.local']
  );
  const [rows] = await conn.execute(
    'SELECT email, password FROM users WHERE email=?',
    ['admin@crm.local']
  );
  const ok = await bcrypt.compare('Admin@1234', rows[0].password);
  console.log('Hash stored  :', rows[0].password.substring(0, 20) + '...');
  console.log('bcrypt verify:', ok ? 'PASS — login will work' : 'FAIL — something wrong');
  await conn.end();
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
"
touch /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/tmp/restart.txt
node -e "
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
(async () => {
  const conn = await mysql.createConnection({
    host: '127.0.0.1', port: 3306,
    user: 'u711648685_prod',
    password: 'k5R+4PVQeLZD',
    database: 'u711648685_prod'
  });

  const [rows] = await conn.execute(
    'SELECT email, password, isActive FROM users WHERE email=?',
    ['admin@crm.local']
  );
  const u = rows[0];
  console.log('--- CURRENT ---');
  console.log('email    :', u.email);
  console.log('isActive :', u.isActive);
  console.log('password :', u.password);
  console.log('is bcrypt:', u.password.startsWith('\$2'));

  const match = await bcrypt.compare('Admin@1234', u.password).catch(() => false);
  console.log('compare  :', match ? 'PASS' : 'FAIL');

  const newHash = await bcrypt.hash('Admin@1234', 12);
  await conn.execute(
    'UPDATE users SET password=?, updatedAt=NOW() WHERE email=?',
    [newHash, 'admin@crm.local']
  );
  const ok = await bcrypt.compare('Admin@1234', newHash);
  console.log('--- AFTER UPDATE ---');
  console.log('new hash :', newHash);
  console.log('verify   :', ok ? 'PASS' : 'FAIL');
  await conn.end();
})().catch(e => { console.error(e.message); process.exit(1); });
"
touch /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/tmp/restart.txt
sleep 3
curl -s -X POST https://chocolate-vulture-466133.hostingersite.com/api/auth/login   -H "Content-Type: application/json"   -d '{"email":"admin@crm.local","password":"Admin@1234"}'
# Check what authController actually has on the server
cat /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/src/controllers/authController.js
# Check what .env the app is reading
cat /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
# Check app logs for errors AFTER a login attempt
curl -s -X POST https://chocolate-vulture-466133.hostingersite.com/api/auth/login   -H "Content-Type: application/json"   -d '{"email":"admin@crm.local","password":"Admin@1234"}' 
tail -5 /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/console.log
clear
# Check what authController actually has on the server
cat /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/src/controllers/authController.js
# Check what .env the app is reading
cat /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env
# Check app logs for errors AFTER a login attempt
curl -s -X POST https://chocolate-vulture-466133.hostingersite.com/api/auth/login   -H "Content-Type: application/json"   -d '{"email":"admin@crm.local","password":"Admin@1234"}' 
tail -5 /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/console.log
node -e "
require('dotenv').config({ path: '/home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs/.env' });
console.log('DATABASE_URL:', process.env.DATABASE_URL);
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.user.findFirst({ where: { email: 'admin@crm.local' } })
  .then(u => { console.log('Prisma found:', u ? u.email + ' isActive:' + u.isActive : 'NULL - NOT FOUND'); return p.\$disconnect(); })
  .catch(e => { console.error('Prisma error:', e.message); return p.\$disconnect(); });
"
clear
# 1. Set up Node path
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
# 2. Go to home
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com
# 3. Extract zip (overwrite existing files)
unzip -o ~/crm-prod-ready.zip
# 4. Install dependencies (mysql2 is there, Prisma will be ignored at runtime)
cd nodejs && npm install --omit=dev
# 5. Seed the admin user (uses mysql2 directly — no Prisma panic)
node src/set-admin.js
# 6. Touch the restart file to trigger Passenger reload
mkdir -p tmp && touch tmp/restart.txt
# 7. Verify login works
curl -s -X POST https://chocolate-vulture-466133.hostingersite.com/api/auth/login   -H "Content-Type: application/json"   -d '{"email":"admin@crm.local","password":"Admin@1234"}' | head -c 200
clear
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com
unzip -o ~/crm-prod-ready.zip
cd /Users/dhanushbabukn/Downloads/crm-prod-ready/nodejs
node src/server.js
cd ~/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install --omit=dev
node setup.js
cd ~/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install --omit=dev
node setup.js
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
cd ~/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install --omit=dev
node setup.js
touch tmp/restart.txt
echo 'export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
touch ~/domains/chocolate-vulture-466133.hostingersite.com/nodejs/tmp/restart.txt
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
cd ~/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install --omit=dev
node setup.js
touch tmp/restart.txt
export PATH="/opt/alt/alt-nodejs18/root/bin:$PATH"
cd ~/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install --omit=dev
node setup.js
touch tmp/restart.txt
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
sed -i 's|Drello%40666|k5R%2B4PVQeLZD|g' .env
grep DATABASE_URL .env   # verify: should show k5R%2B4PVQeLZD
cd /home/u711648685/domains/chocolate-vulture-466133.hostingersite.com/nodejs
npm install --production
/opt/alt/alt-nodejs18/root/bin/npm install --production
mkdir -p tmp
touch tmp/restart.txt

// Run once on the server: node setup.js
// Drops all tables, recreates them, then seeds the admin user.
require('dotenv').config();
const mysql  = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

function cuid() { return 'c' + crypto.randomBytes(16).toString('hex'); }

async function main() {
  const conn = await mysql.createConnection({
    host:               process.env.DB_HOST || '127.0.0.1',
    port:               parseInt(process.env.DB_PORT) || 3306,
    user:               process.env.DB_USER,
    password:           process.env.DB_PASS,
    database:           process.env.DB_NAME,
    multipleStatements: true,
  });

  console.log('Dropping existing tables...');
  await conn.query(`
    SET FOREIGN_KEY_CHECKS = 0;
    DROP TABLE IF EXISTS documents;
    DROP TABLE IF EXISTS contacts;
    DROP TABLE IF EXISTS accounts;
    DROP TABLE IF EXISTS \`cases\`;
    DROP TABLE IF EXISTS opportunities;
    DROP TABLE IF EXISTS leads;
    DROP TABLE IF EXISTS settings;
    DROP TABLE IF EXISTS users;
    SET FOREIGN_KEY_CHECKS = 1;
  `);

  console.log('Creating tables...');
  await conn.query(`
    CREATE TABLE \`users\` (
      \`id\`        VARCHAR(191) NOT NULL,
      \`name\`      VARCHAR(191) NOT NULL,
      \`email\`     VARCHAR(191) NOT NULL,
      \`username\`  VARCHAR(191) NULL,
      \`phone\`     VARCHAR(191) NULL,
      \`password\`  VARCHAR(191) NOT NULL,
      \`role\`      VARCHAR(191) NOT NULL DEFAULT 'user',
      \`userType\`  VARCHAR(191) NULL DEFAULT 'Sales',
      \`isActive\`  BOOLEAN NOT NULL DEFAULT true,
      \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      UNIQUE INDEX \`users_email_key\`(\`email\`),
      UNIQUE INDEX \`users_username_key\`(\`username\`),
      UNIQUE INDEX \`users_phone_key\`(\`phone\`),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`settings\` (
      \`key\`       VARCHAR(191) NOT NULL,
      \`value\`     TEXT NOT NULL,
      \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`key\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`leads\` (
      \`id\`           VARCHAR(191) NOT NULL,
      \`firstName\`    VARCHAR(191) NOT NULL,
      \`lastName\`     VARCHAR(191) NOT NULL,
      \`email\`        VARCHAR(191) NULL,
      \`phone\`        VARCHAR(191) NULL,
      \`company\`      VARCHAR(191) NULL,
      \`jobTitle\`     VARCHAR(191) NULL,
      \`status\`       VARCHAR(191) NOT NULL DEFAULT 'New',
      \`source\`       VARCHAR(191) NULL,
      \`notes\`        TEXT NULL,
      \`rating\`       VARCHAR(191) NULL,
      \`assignedToId\` VARCHAR(191) NULL,
      \`createdById\`  VARCHAR(191) NOT NULL,
      \`createdAt\`    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\`    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`opportunities\` (
      \`id\`           VARCHAR(191) NOT NULL,
      \`name\`         VARCHAR(191) NOT NULL,
      \`accountName\`  VARCHAR(191) NULL,
      \`amount\`       DOUBLE NULL,
      \`stage\`        VARCHAR(191) NOT NULL DEFAULT 'Prospecting',
      \`closeDate\`    DATETIME(3) NULL,
      \`probability\`  INTEGER NULL,
      \`description\`  TEXT NULL,
      \`type\`         VARCHAR(191) NULL,
      \`leadId\`       VARCHAR(191) NULL,
      \`assignedToId\` VARCHAR(191) NULL,
      \`createdById\`  VARCHAR(191) NOT NULL,
      \`createdAt\`    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\`    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`cases\` (
      \`id\`            VARCHAR(191) NOT NULL,
      \`subject\`       VARCHAR(191) NOT NULL,
      \`description\`   TEXT NULL,
      \`status\`        VARCHAR(191) NOT NULL DEFAULT 'Open',
      \`priority\`      VARCHAR(191) NOT NULL DEFAULT 'Medium',
      \`type\`          VARCHAR(191) NULL,
      \`accountName\`   VARCHAR(191) NULL,
      \`contactName\`   VARCHAR(191) NULL,
      \`contactEmail\`  VARCHAR(191) NULL,
      \`resolution\`    TEXT NULL,
      \`assignedToId\`  VARCHAR(191) NULL,
      \`createdById\`   VARCHAR(191) NOT NULL,
      \`createdAt\`     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\`     DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`accounts\` (
      \`id\`             VARCHAR(191) NOT NULL,
      \`name\`           VARCHAR(191) NOT NULL,
      \`type\`           VARCHAR(191) NULL,
      \`industry\`       VARCHAR(191) NULL,
      \`website\`        VARCHAR(191) NULL,
      \`phone\`          VARCHAR(191) NULL,
      \`billingCity\`    VARCHAR(191) NULL,
      \`billingState\`   VARCHAR(191) NULL,
      \`billingCountry\` VARCHAR(191) NULL,
      \`annualRevenue\`  DOUBLE NULL,
      \`employees\`      INTEGER NULL,
      \`description\`    TEXT NULL,
      \`createdById\`    VARCHAR(191) NOT NULL,
      \`createdAt\`      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\`      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`contacts\` (
      \`id\`          VARCHAR(191) NOT NULL,
      \`firstName\`   VARCHAR(191) NOT NULL,
      \`lastName\`    VARCHAR(191) NOT NULL,
      \`email\`       VARCHAR(191) NULL,
      \`phone\`       VARCHAR(191) NULL,
      \`jobTitle\`    VARCHAR(191) NULL,
      \`department\`  VARCHAR(191) NULL,
      \`leadSource\`  VARCHAR(191) NULL,
      \`accountId\`   VARCHAR(191) NULL,
      \`createdById\` VARCHAR(191) NOT NULL,
      \`createdAt\`   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\`   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE TABLE \`documents\` (
      \`id\`           VARCHAR(191) NOT NULL,
      \`name\`         VARCHAR(191) NOT NULL,
      \`originalName\` VARCHAR(191) NOT NULL,
      \`mimeType\`     VARCHAR(191) NOT NULL DEFAULT 'application/octet-stream',
      \`size\`         INTEGER NOT NULL DEFAULT 0,
      \`storedName\`   VARCHAR(191) NOT NULL,
      \`uploadedById\` VARCHAR(191) NOT NULL,
      \`createdAt\`    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updatedAt\`    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (\`id\`)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  `);

  console.log('Seeding admin user...');
  const now  = new Date();
  const hash = await bcrypt.hash('Admin@1234', 12);
  await conn.execute(
    `INSERT INTO users (id, name, email, password, role, userType, isActive, createdAt, updatedAt)
     VALUES (?, 'System Admin', 'admin@crm.local', ?, 'admin', 'System Admin', 1, ?, ?)`,
    [cuid(), hash, now, now]
  );

  console.log('');
  console.log('Setup complete!');
  console.log('  Login → admin@crm.local / Admin@1234');
  await conn.end();
}

main().catch(e => { console.error(e); process.exit(1); });

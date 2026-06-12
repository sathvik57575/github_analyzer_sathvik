const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Bhanu@74',
    timezone: '+00:00',
  });

  const dbName = process.env.DB_NAME || 'github_analyzer_sathvik';

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);
    console.log(`Database "${dbName}" ready`);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id              INT AUTO_INCREMENT PRIMARY KEY,
        github_id       BIGINT UNSIGNED NOT NULL UNIQUE,
        username        VARCHAR(100) NOT NULL UNIQUE,
        name            VARCHAR(255),
        bio             TEXT,
        avatar_url      VARCHAR(500),
        profile_url     VARCHAR(500),
        location        VARCHAR(255),
        public_repos    INT DEFAULT 0,
        followers       INT DEFAULT 0,
        following       INT DEFAULT 0,
        analyzed_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_refreshed  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Table "profiles" ready');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS repositories (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        profile_id    INT NOT NULL,
        repo_name     VARCHAR(255) NOT NULL,
        description   TEXT,
        html_url      VARCHAR(500),
        language      VARCHAR(100),
        stars         INT DEFAULT 0,
        forks         INT DEFAULT 0,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Table "repositories" ready');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS scores (
        id              INT AUTO_INCREMENT PRIMARY KEY,
        profile_id      INT NOT NULL UNIQUE,
        total_stars     INT DEFAULT 0,
        total_forks     INT DEFAULT 0,
        overall_score   DECIMAL(5,2) DEFAULT 0.00,
        computed_at     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Table "scores" ready');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS languages (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        profile_id  INT NOT NULL,
        language    VARCHAR(100) NOT NULL,
        repo_count  INT DEFAULT 0,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Table "languages" ready');

    console.log('\n Database setup complete!');
  } finally {
    await connection.end();
  }
}

setupDatabase().catch((err) => {
  console.error(' Setup failed:', err.message);
  process.exit(1);
});

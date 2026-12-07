import db from './db.js';
import fs from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const setupDatabase = async () => {
    let hasData = false;
    try {
        const result = await db.query(
            "SELECT EXISTS (SELECT 1 FROM cases LIMIT 1) as has_data"
        );
        hasData = result.rows[0]?.has_data || false;
    } catch (error) {
        hasData = false;
    }
    
    if (hasData) {
        console.log('Database already seeded');
        return true;
    }
    
    // No tables found - build the schema
    console.log('Seeding database...');
    const schemaPath = join(__dirname, '..', 'sql', 'schema.sql');
    const seedSQL = fs.readFileSync(schemaPath, 'utf8');
    await db.query(seedSQL);
    console.log('Database seeded successfully');

    // Run seed.sql if it exists (to seed the db)
    const seedPath = join(__dirname, '..', 'sql', 'seed.sql');
    if (fs.existsSync(seedPath)) {
        const practiceSQL = fs.readFileSync(seedPath, 'utf8');
        await db.query(practiceSQL);
        console.log('Practice database tables initialized');
    }
    
    return true;
};

const testConnection = async () => {
    const result = await db.query('SELECT NOW() as current_time');
    console.log('Database connection successful:', result.rows[0].current_time);
    return true;
};

export { setupDatabase, testConnection };

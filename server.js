import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupDatabase, testConnection } from './src/models/setup.js';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { startSessionCleanup } from './src/utils/session.js';
import routes from './src/controllers/routes.js';
import { addVariables } from './src/middleware/global.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';

// Server Config
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const NODE_ENV = (process.env.NODE_ENV || 'production').toLowerCase();
const PORT = Number(process.env.PORT) || 3000;

// Setup Express Server
const app = express();
const pgSession = connectPgSimple(session);
if (NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Configure session middleware
app.use(session({
    store: new pgSession({
        conObject: {
            connectionString: process.env.DB_URL
        },
        tableName: 'session',
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET || 'development-only-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
    }
}));

// configure express
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Global middleware
app.use(addVariables);

// Routes
app.use('/', routes);

// error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Websocket
if (NODE_ENV.includes('dev')) {
    const ws = await import('ws');

    try {
        const wsPort = parseInt(PORT) + 1;
        const wsServer = new ws.WebSocketServer({ port: wsPort });

        wsServer.on('listening', () => {
            console.log(`WebSocket server is running on port ${wsPort}`);
        });

        wsServer.on('error', (error) => {
            console.error('WebSocket server error:', error);
        });
    } catch (error) {
        console.error('Failed to start WebSocket server:', error);
    }
}

// Start server
async function startServer() {
    try {
        console.log('Starting application...');
        console.log(`Environment: ${NODE_ENV}`);
        console.log(`Port: ${PORT}`);

        console.log('Testing database connection...');
        await testConnection();
        console.log('Database connection successful.');

        console.log('Setting up database...');
        await setupDatabase();
        console.log('Database setup complete.');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is running on http://127.0.0.1:${PORT}`);

            startSessionCleanup();
        });

    } catch (error) {
        console.error('Failed to start application:', error);
        process.exit(1);
    }
}

startServer();
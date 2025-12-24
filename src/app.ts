import express, { Express } from 'express';
import session from 'express-session';
import bodyParser from 'body-parser';
import qrRoutes from './routes/qrRoutes';

export function createApp(): Express {
    const app = express();

    // Middleware
    app.use(bodyParser.urlencoded({ extended: true }));
    app.use(bodyParser.json());

    // Session configuration
    app.use(session({
        secret: 'treasure-hunt-secret-key-2024',
        resave: false,
        saveUninitialized: true,
        cookie: {
            secure: false,
            maxAge: 24 * 60 * 60 * 1000
        }
    }));

    // Routes
    app.use('/qr', qrRoutes);

    // Home redirect
    app.get('/', (req, res) => {
        res.redirect('/qr/scan');
    });

    return app;
}

// Only start server if this file is run directly
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    const app = createApp();

    app.listen(PORT, () => {
        console.log(`🏴‍☠️ Treasure Hunt server running at http://localhost:${PORT}`);
        console.log(`📱 Scan endpoint: http://localhost:${PORT}/qr/scan`);
    });
}
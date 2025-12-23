import express from 'express';
import session from 'express-session';
import bodyParser from 'body-parser';
import qrRoutes from './routes/qrRoutes';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Session configuration
app.use(session({
    secret: 'treasure-hunt-secret-key-2024',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Routes
app.use('/qr', qrRoutes);

// Home redirect
app.get('/', (req, res) => {
    res.redirect('/qr/scan');
});

// Start server
app.listen(PORT, () => {
    console.log(`🏴‍☠️ Treasure Hunt server running at http://localhost:${PORT}`);
    console.log(`📱 Scan endpoint: http://localhost:${PORT}/qr/scan`);
});
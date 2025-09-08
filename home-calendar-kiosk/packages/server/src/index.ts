import express from 'express';
import cors from 'cors';
import calendarRoutes from './routes/calendar';
import path from 'path';
import { config } from 'dotenv';

config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json());

app.use('/api/calendar', calendarRoutes);

// In production, optionally serve the client build if co-hosted
if (process.env.NODE_ENV === 'production') {
    const clientDist = path.resolve(__dirname, '../../client/dist');
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => {
        res.sendFile(path.join(clientDist, 'index.html'));
    });
}

app.listen(PORT, HOST, () => {
    const os = require('os');
    const nets = os.networkInterfaces();
    const addrs: string[] = [];
    for (const name of Object.keys(nets)) {
        for (const net of nets[name] || []) {
            if (net.family === 'IPv4' && !net.internal) addrs.push(net.address);
        }
    }
    console.log(`[server] Listening on ${HOST}:${PORT}`);
    if (addrs.length) {
        addrs.forEach(a => console.log(`[server] LAN URL: http://${a}:${PORT}`));
    } else {
        console.log('[server] No external IPv4 addresses detected');
    }
});
import express from 'express';
import cors from 'cors';
import calendarRoutes from './routes/calendar';
import path from 'path';
import { config } from 'dotenv';

config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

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

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
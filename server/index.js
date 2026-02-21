import express from 'express';
import cors from 'cors';
import registerRoutes from './routes/register.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', registerRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`Servidor Ciber-Ciudadanos en http://localhost:${PORT}`);
});

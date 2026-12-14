import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './src/config/db.js';
import authRoutes from './src/routes/authRoutes.js';

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/api/health', (req, res)=>{
  res.json({status:'OK', message:'DevTrack API is running'});
});

const PORT = process.env.PORT || 4000;
app.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './src/config/db.js';
import authRoutes from './src/routes/authRoutes.js';
import projectRoutes from './src/routes/projectRoutes.js';
import issueRoutes from './src/routes/issuesRoutes.js';
import {notFound, errorHandler} from './src/middleware/errorMiddleware.js';

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());


app.get('/api/health', (req, res)=>{
  res.json({status:'OK', message:'DevTrack API is running'});
});

//ApI Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/issues', issueRoutes);


//Error Handling Middleware

app.use(notFound);
app.use(errorHandler);



const PORT = process.env.PORT || 4000;
app.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});
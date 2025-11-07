import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';

import { notFoundHandler, errorHandler } from './middlewares/errorMiddleware.js';
import apiRouter from './routes/index.js';
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ message: 'Spare Parts Inventory Management API' });
});

app.use('/api', apiRouter);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;



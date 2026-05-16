import express, { ErrorRequestHandler } from 'express';
import { errorHandler, NotFoundError } from '@teleshop/common';

const app = express();

app.set('trust proxy', true);

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).send({ status: 'ok', service: 'notification-service' });
});


app.all(/.*/, () => {
  throw new NotFoundError();
});

app.use(errorHandler as unknown as ErrorRequestHandler);

export { app };

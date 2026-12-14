import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import postsRouter from './posts/routes.js'

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(postsRouter);

const port = process.env.PORT;
app.listen(port, () => console.log(`Server is listening on port ${port}`));

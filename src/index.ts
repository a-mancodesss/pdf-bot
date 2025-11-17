import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { Queue } from 'bullmq';
import { QdrantVectorStore } from '@langchain/qdrant';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import OpenAI from 'openai';
dotenv.config();
const app = express()

app.use(cors({origin: process.env.FRONTEND_URL??'http://localhost:3000'}));
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const client = new OpenAI({
    apiKey: process.env.GOOGLE_API_KEY!,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});
const fileUploadQueue = new Queue('file-upload-queue', {
  connection: {
    host: process.env.VALKEY_HOST??'localhost',
    port: 6379,
  },
});

const upload = multer({ storage });
const port = process.env.PORT || 8080;
app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.post('/upload', upload.single('pdf'), async (req, res) => {
    if (!req.file) {
        console.log('No file uploaded.');
        return res.status(400).send('No file uploaded.');
    }

    try {
        await fileUploadQueue.add('file-upload-job', JSON.stringify({
            filename: req.file.originalname,
            destination: req.file.destination,
            path: req.file.path,
        }));

        res.status(200).send(`File ${req.file.originalname} uploaded successfully.`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error.');
    }
});

app.post('/chat', async (req, res) => {
  const userQuery = req.body.query;
  console.log('Received user query:', userQuery);
   const embeddings = new GoogleGenerativeAIEmbeddings({
      model: 'models/gemini-embedding-001',
      apiKey: process.env.GOOGLE_API_KEY!,
    });

  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: `http://${process.env.QDRANT_HOST ?? 'localhost'}:6333`,
      collectionName: 'CVquery',
    }
  );
  const ret = vectorStore.asRetriever({
    k: 2,
  });
  const result = await ret.invoke(userQuery);
  console.log('Retrieved documents:', result,'\n\n');
  const SYSTEM_PROMPT = `
  You are helfull AI Assistant who answeres the user query based on the available context from PDF File.
  Context:
  ${JSON.stringify(result)}
  `;

  const chatResult = await client.chat.completions.create({
    model: 'gemini-2.0-flash',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userQuery },
    ],
  });
  const response = {
    message: chatResult.choices[0]!.message.content,
    docs: result,
  }
  console.log('Response to be sent:\n\n', response, '\n\n');
  return res.status(200).json({ success: true, data: response.message});
});

app.listen(port, () => {
  console.log(`Example app listening on http://localhost:${port}`)
})
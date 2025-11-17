import { Worker } from 'bullmq';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { QdrantVectorStore } from '@langchain/qdrant';
import { Document } from '@langchain/core/documents';
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { CharacterTextSplitter } from '@langchain/textsplitters';
import dotenv from 'dotenv';

dotenv.config();

const worker = new Worker(
  'file-upload-queue',
  async (job) => {
    console.log(`Job:`, job.data);
    const data = typeof job.data === 'string' ? JSON.parse(job.data) : job.data;
  
    // Load the PDF
    const loader = new PDFLoader(data.path);
    const docs = await loader.load();
    console.log('What are docs:', docs);
    
    const textSplitter = new CharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    if(!docs[0]) {
      console.log(`No documents found in the PDF: ${data.path}`);
      return;
    }
    const splitDocs: Document<Record<string, any>>[] = [];
    for (let pageIndex = 0; pageIndex < docs.length; pageIndex++) {
      const doc = docs[pageIndex];
      if (!doc || !doc.pageContent) {
        continue;
      }
      const chunks = await textSplitter.splitText(doc.pageContent);
      chunks.forEach((text, chunkIndex) =>
        splitDocs.push(
          new Document({
            pageContent: text,
            metadata: {
              source: data.path,
              originalPage: pageIndex + 1,
              chunkIndex,
            },
          })
        )
      );
    }

    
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
    
    await vectorStore.addDocuments(splitDocs);
    console.log('What are splitDocs:', splitDocs);
    console.log(`All docs are added to vector store`);
  },
  {
    concurrency: 100,
    connection: {
      host: process.env.VALKEY_HOST??'localhost',
      port: 6379,
    },
  }
);
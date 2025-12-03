<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

# Legal Document Analyzer (Gemini + RAG)

A full-stack AI application that allows users to upload PDFs, images, or text files, automatically extract text, build a knowledge base, and ask AI-powered follow-up questions using Google’s Gemini models.

The UI is automatically generated from Google AI Studio, but the full project can be run locally and deployed anywhere.

# Features
## Document Processing

Upload PDF / Image / Text files

Automatic OCR (via Gemini)

Extraction of structured text

## Knowledge Base

Create collections

Store and process uploaded files

Enables retrieval for follow-up questions

## AI Chat (Gemini)

Ask any legal-related questions

Context-aware responses

Cites documents in the knowledge base

## Download Answer as PDF / DOCX

Clean formatting

1.5 line spacing

Full justified alignment

Supports paragraphs, bullets, numbered points

## Modular Code Structure

React components in /components

Gemini calls in /services/geminiService.ts

Easy to extend or replace with your own model

## Project Structure
legal-document-analyzer/

 ├── .env.local                # Add your Gemini API key here
 
 ├── .gitignore
 
 ├── App.tsx                   # Root application
 
 ├── index.html
 
 ├── index.tsx                 # Entry point
 
 ├── package.json
 
 ├── README.md
 
 ├── tsconfig.json
 
 ├── vite.config.ts
 
 │
 
 ├── components/
 
 │    ├── ChatInterface.tsx
 
 │    ├── ChatSidebar.tsx
 
 │    ├── DocumentViewer.tsx
 
 │    ├── ExtractionResult.tsx
 
 │    ├── FileUpload.tsx
 
 │    ├── Header.tsx
 
 │    ├── KnowledgeBase.tsx
 
 │    ├── Loader.tsx
 
 │    └── icons.tsx
 
 │
 
 ├── services/
 
 │    └── geminiService.ts     # All Gemini API calls
 
 │
 
 └── types.ts

## Run Locally
Prerequisites

✔ Node.js (v16+)
✔ Gemini API Key

1. Install Dependencies
npm install

2. Set Your Gemini API Key

Open .env.local and add:

GEMINI_API_KEY=your_api_key_here


If the file doesn't exist, create it manually.

3. Run the App
npm run dev


Your app will be available at:

http://localhost:5173

## Build for Production
npm run build
npm run preview


Deployable to:

Vercel

Netlify

Firebase Hosting

GitHub Pages

Any static hosting provider

## How the AI Works
geminiService.ts handles:

Document extraction

Knowledge Base search

Gemini Pro/Flash chat responses

Optional formatting logic for export

components/ handles:

UI

File uploads

Chat interface

Knowledge Base UI

Document rendering

## Contributing

Pull requests, improvements, and suggestions are welcome!

If you found this project helpful, please ⭐ star the repo on GitHub.

## License

MIT License — free for personal and commercial use.

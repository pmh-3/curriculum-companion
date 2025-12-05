# AI Curriculum Assistant: example usage of langchain.

This is an MVP application to help teachers of any subject or grade level design units and assignments using an AI assistant.

## Overview

**Curriculum Assistant** is a tool that bridges the gap between brainstorming and content creation. Teachers can chat naturally with an AI agent to outline unit goals and lesson ideas. Once a concept is approved, the assistant automatically converts it into a fully structured assignment—complete with instructions, examples, and learning objectives—allowing educators to move from idea to execution quickly.

## Demo

<img width="1748" height="1323" alt="Screenshot 2025-12-04 at 6 50 44 PM" src="https://github.com/user-attachments/assets/df123fcd-0564-4de2-8c39-b8d087f7bf78" />

## Prerequisites

- Node.js (v14+)
- npm
- Google Gemini API Key (Free tier available)

## Setup & Run

1. **Clone the repository** (if you haven't already).

2. **Get a Gemini API Key**:
   - Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
   - Click "Create API Key".
   - The free tier is sufficient for this application.

3. **Configure Environment Variables**:
   Copy `env.example` to `.env` in the root directory and add your Google API Key.
   ```bash
   cp env.example .env
   # Edit .env and set GOOGLE_API_KEY=AIza...
   ```

4. **Start the Application**:
   Run the startup script from the root directory:
   ```bash
   ./start-dev.sh
   ```

   This script will:
   - Install backend dependencies (if missing).
   - Install frontend dependencies (if missing).
   - Start the Backend server on http://localhost:4000.
   - Start the Frontend development server on http://localhost:3000 and open it in your browser.

## Usage

1. **Chat**: Use the chat pane on the left to discuss curriculum ideas with the assistant.
   - Example: "I want a unit on the water cycle for 5th grade."
   - Example: "Help me plan a history lesson on the Industrial Revolution for 10th graders."
2. **Clarify**: Answer the assistant's clarifying questions to refine the scope and assessment type.
3. **Create Assignment**: Once the assistant proposes ideas, ask it to "create the assignment for idea #1" (or similar).
4. **View & Edit**: The assignment will appear in the right pane. You can edit the JSON and click "Save".

## Architecture

- **Backend**: Node.js, Express, LangChain, Google Gemini (via `@langchain/google-genai`).
- **Frontend**: React (Create React App), TypeScript.
- **Persistence**: `localStorage` (browser) for chat history and current assignment.

## Troubleshooting

- If the frontend fails to connect to the backend, ensure the backend is running on port 4000.
- If you see API errors, check your `.env` file and ensure `GOOGLE_API_KEY` is set correctly.

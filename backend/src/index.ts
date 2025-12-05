import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { runTeacherAgent } from "./agent/agent";
import type { ChatMessage, Assignment } from "./shared/types";

dotenv.config({ path: "../.env" });

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Type definitions for the request body
interface TeacherChatRequest {
  messages: ChatMessage[];
  currentAssignment: Assignment | null;
}

app.post("/api/teacher-chat", async (req: Request, res: Response) => {
  try {
    const { messages, currentAssignment } = req.body as TeacherChatRequest;

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Invalid messages format" });
      return;
    }

    const result = await runTeacherAgent(messages, currentAssignment);
    res.json(result);
  } catch (error) {
    console.error("Error in teacher-chat:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


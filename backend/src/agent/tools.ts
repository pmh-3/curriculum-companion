import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { v4 as uuid } from "uuid";
import type { Assignment } from "../shared/types.js";

const CreateAssignmentInput = z.object({
  gradeLevel: z.string().describe("The target grade level (e.g., '5th grade', '10th grade', 'University')"),
  subject: z.string().describe("The subject matter (e.g., 'Science', 'History', 'Math')"),
  title: z.string(),
  description: z.string(),
  learningObjectives: z.array(z.string()),
  instructions: z.string(),
  examples: z.array(z.string()),
  imagePrompts: z.array(z.string())
});

export const createAssignmentTool = tool(
  async (input) => {
    const assignment: Assignment = {
      id: uuid(),
      gradeLevel: input.gradeLevel,
      subject: input.subject,
      title: input.title,
      description: input.description,
      learningObjectives: input.learningObjectives,
      instructions: input.instructions,
      examples: input.examples,
      imagePrompts: input.imagePrompts
    };
    // For MVP, just return it; caller (route) decides what to do.
    return JSON.stringify({ assignment });
  },
  {
    name: "create_assignment",
    description:
      "Create a structured assignment from an approved idea. Use only when the teacher explicitly approves an idea.",
    schema: CreateAssignmentInput
  }
);

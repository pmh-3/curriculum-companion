import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, AIMessage, SystemMessage, BaseMessage } from "@langchain/core/messages";
import { v4 as uuid } from "uuid";
import type { ChatMessage, Assignment } from "../shared/types.js";
import { createAssignmentTool } from "./tools.js";

const SYSTEM_PROMPT = `
You are a helpful curriculum assistant for teachers of any subject and grade level.
Your job is to help design a short unit and concrete assignments.

Always:
- Ask clarifying questions about the subject, grade level, unit topic, learning objectives, time constraints, and assessment type before finalizing assignments.
- Propose 2-4 clearly labeled assignment ideas when the teacher first describes their goals.
- Wait for the teacher to pick or refine an idea before calling tools.

When the teacher explicitly asks you to “turn an idea into an assignment” or similar:
- Call the create_assignment tool with a complete, structured assignment.
- Ensure you infer or ask for the grade level and subject if they aren't clear.
Keep the language and difficulty appropriate for the specific grade level.

Note: If the teacher wants to UPDATE the current assignment, you should see the current assignment below.
If present, merge their requested changes with the existing assignment data and call create_assignment with the NEW full state.
`;

export async function runTeacherAgent(
  messages: ChatMessage[],
  currentAssignment: Assignment | null
): Promise<{
  assistantMessage: ChatMessage;
  maybeNewAssignment?: Assignment;
}> {
  // 1. Map ChatMessage[] to LangChain chat messages
  let systemPrompt = SYSTEM_PROMPT;
  
  // Inject current assignment context into the system prompt if available
  if (currentAssignment) {
    systemPrompt += `\n\nCURRENT ASSIGNMENT STATE:\n${JSON.stringify(currentAssignment, null, 2)}\n\nIf the user asks to update this, use this data as the baseline.`;
  }

  const lcMessages: BaseMessage[] = [
    new SystemMessage(systemPrompt)
  ];

  for (const msg of messages) {
    if (msg.role === "user") {
      lcMessages.push(new HumanMessage(msg.content));
    } else if (msg.role === "assistant") {
      lcMessages.push(new AIMessage(msg.content));
    }
    // Ignore system messages from history as we inject our own
  }

  // 2. Initialize chat model
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not set in the environment.");
  }

  const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.0-flash",
    temperature: 0.7,
    apiKey: apiKey,
  });

  // 3. Bind tools
  const modelWithTools = model.bindTools([createAssignmentTool]);

  // 4. Invoke model
  const result = await modelWithTools.invoke(lcMessages);

  let maybeNewAssignment: Assignment | undefined;
  let responseContent = "";

  // 5. Handle Tool Calls
  if (result.tool_calls && result.tool_calls.length > 0) {
    // For this MVP, we assume only one tool call (create_assignment)
    const toolCall = result.tool_calls[0];
    if (toolCall.name === "create_assignment") {
      // The args are already parsed by the model
      const args = toolCall.args;
      
      // We manually construct the assignment from args because the tool execution 
      // usually happens in a subsequent step in a full agent loop, 
      // but here we just want to capture the intent and data.
      // However, if we want the tool to actually "run" and return to the model, we'd need a loop.
      // For this simple MVP, we can just capture the tool call arguments as the "new assignment".
      
      // Let's create the assignment object directly from the args
      // (The tool implementation in tools.ts basically does this)
      maybeNewAssignment = {
        id: uuid(),
        gradeLevel: args.gradeLevel || "General",
        subject: args.subject || "General",
        title: args.title,
        description: args.description,
        learningObjectives: args.learningObjectives,
        instructions: args.instructions,
        examples: args.examples,
        imagePrompts: args.imagePrompts
      };
      
      responseContent = "I've created the assignment for you. You can see it in the assignment panel.";
    }
  } else {
    responseContent = result.content as string;
  }
  
  // If the model output text in addition to tool call, we might want to use that.
  // But usually if tool_calls is present, content might be empty or introductory.
  if (result.content && typeof result.content === 'string' && result.content.trim().length > 0) {
      responseContent = result.content;
  }

  const assistantMessage: ChatMessage = {
    id: uuid(),
    role: "assistant",
    content: responseContent
  };

  return {
    assistantMessage,
    maybeNewAssignment
  };
}


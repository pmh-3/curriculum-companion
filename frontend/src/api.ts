import type { ChatMessage, Assignment } from "./types";

export type TeacherChatRequest = {
  messages: ChatMessage[];
  currentAssignment: Assignment | null;
};

export type TeacherChatResponse = {
  assistantMessage: ChatMessage;
  maybeNewAssignment?: Assignment;
};

export async function callTeacherChat(
  payload: TeacherChatRequest
): Promise<TeacherChatResponse> {
  const res = await fetch("/api/teacher-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error("Teacher chat API failed");
  }

  return res.json();
}


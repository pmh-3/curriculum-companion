import type { ChatMessage, Assignment } from "./types";

export function loadMessages(): ChatMessage[] {
  const raw = localStorage.getItem("science-curriculum-messages");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveMessages(messages: ChatMessage[]): void {
  localStorage.setItem("science-curriculum-messages", JSON.stringify(messages));
}

export function loadAssignment(): Assignment | null {
  const raw = localStorage.getItem("science-curriculum-assignment");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAssignment(assignment: Assignment | null): void {
  if (!assignment) {
    localStorage.removeItem("science-curriculum-assignment");
    return;
  }
  localStorage.setItem("science-curriculum-assignment", JSON.stringify(assignment));
}


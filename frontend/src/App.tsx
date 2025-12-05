import React, { useState, useEffect } from "react";
import { ChatPane } from "./components/ChatPane";
import { AssignmentPane } from "./components/AssignmentPane";
import { loadMessages, saveMessages, loadAssignment, saveAssignment } from "./storage";
import { callTeacherChat } from "./api";
import type { ChatMessage, Assignment } from "./types";
import { v4 as uuid } from "uuid";

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentAssignment, setCurrentAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const msgs = loadMessages();
    const asgn = loadAssignment();
    
    if (msgs.length === 0) {
      const initialMsg: ChatMessage = {
        id: uuid(),
        role: "assistant",
        content: "Please tell me more about the class you're planning. What topics will it cover? What do you want your students to learn?"
      };
      setMessages([initialMsg]);
      saveMessages([initialMsg]);
    } else {
      setMessages(msgs);
    }
    
    setCurrentAssignment(asgn);
  }, []);

  const handleSend = async (content: string) => {
    const userMsg: ChatMessage = {
      id: uuid(),
      role: "user",
      content,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    saveMessages(newMessages);
    setLoading(true);

    try {
      const response = await callTeacherChat({
        messages: newMessages,
        currentAssignment,
      });

      const updatedMessages = [...newMessages, response.assistantMessage];
      setMessages(updatedMessages);
      saveMessages(updatedMessages);

      if (response.maybeNewAssignment) {
        // Force a clear/reset before setting new one if needed, 
        // but React state update replaces it entirely.
        // If the issue is "stale state" in the pane, this replace should handle it.
        // However, if we want to explicitly visually "clear" it for a split second or ensure it's fresh:
        setCurrentAssignment(null); 
        setTimeout(() => {
             setCurrentAssignment(response.maybeNewAssignment!);
             saveAssignment(response.maybeNewAssignment!);
        }, 0);
      }
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: uuid(),
        role: "assistant",
        content: "I'm sorry, something went wrong. Please try again.",
      };
      const updatedMessages = [...newMessages, errorMsg];
      setMessages(updatedMessages);
      saveMessages(updatedMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignmentChange = (newAssignment: Assignment | null) => {
    setCurrentAssignment(newAssignment);
    saveAssignment(newAssignment);
  };

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", overflow: "hidden" }}>
      <div style={{ flex: 1, borderRight: "1px solid #ccc", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <ChatPane messages={messages} onSend={handleSend} loading={loading} />
      </div>
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <AssignmentPane assignment={currentAssignment} onAssignmentChange={handleAssignmentChange} />
      </div>
    </div>
  );
}

export default App;

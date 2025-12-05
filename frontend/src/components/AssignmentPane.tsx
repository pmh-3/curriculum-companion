import React, { useState, useEffect } from "react";
import type { Assignment } from "../types";

import ReactMarkdown from "react-markdown";

type AssignmentPaneProps = {
  assignment: Assignment | null;
  onAssignmentChange: (assignment: Assignment | null) => void;
};

export const AssignmentPane: React.FC<AssignmentPaneProps> = ({ assignment, onAssignmentChange }) => {
  // Local state for form fields
  const [formState, setFormState] = useState<Assignment | null>(null);
  // New state to toggle markdown preview vs raw edit for instructions
  const [showPreview, setShowPreview] = useState(false);

  // Sync props to local state when assignment changes
  useEffect(() => {
    setFormState(assignment);
  }, [assignment]);

  const handleChange = (field: keyof Assignment, value: any) => {
    if (!formState) return;
    const updated = { ...formState, [field]: value };
    setFormState(updated);
  };

  const handleListChange = (field: "learningObjectives" | "examples" | "imagePrompts", index: number, value: string) => {
    if (!formState) return;
    const newList = [...formState[field]];
    newList[index] = value;
    setFormState({ ...formState, [field]: newList });
  };

  const handleAssign = () => {
    if (!formState) return;
    onAssignmentChange(formState);
    alert(`Assignment "${formState.title}" has been assigned to the class!`);
  };

  if (!assignment || !formState) {
    return (
      <div style={styles.emptyState}>
        <div style={styles.emptyIcon}></div>
        <h3>No Assignment Yet</h3>
        <p>Chat with the assistant to draft your first assignment.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.badge}>AI Draft</div>
        <h2 style={styles.headerTitle}>Edit Assignment</h2>
      </div>

      <div style={styles.scrollArea}>
        {/* Title Section */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Assignment Title</label>
          <input
            style={styles.titleInput}
            value={formState.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="Enter assignment title..."
          />
        </div>

        {/* Metadata Pills */}
        <div style={styles.metaRow}>
          <span style={{...styles.pill, ...styles.pillGrade}}>{formState.gradeLevel}th Grade</span>
          <span style={{...styles.pill, ...styles.pillSubject}}>{formState.subject.toUpperCase()}</span>
          <span style={{...styles.pill, ...styles.pillDuration}}>Duration: 1 Week</span>
          <span style={{...styles.pill, ...styles.pillDue}}>Due: Friday</span>
        </div>

        {/* Top Grid: Learning Objectives & Examples */}
        <div style={styles.grid}>
          
          {/* Left Col: Objectives */}
          <div style={styles.gridCol}>
            <label style={styles.label}>Learning Objectives</label>
            <div style={styles.card}>
              {formState.learningObjectives.map((obj, i) => (
                <div key={i} style={styles.listItem}>
                  <span style={styles.bullet}>•</span>
                  <input
                    style={styles.plainInput}
                    value={obj}
                    onChange={(e) => handleListChange("learningObjectives", i, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right Col: Student Examples */}
          <div style={styles.gridCol}>
            <label style={styles.label}>Examples for Students</label>
            <div style={styles.card}>
              {formState.examples.map((ex, i) => (
                 <div key={i} style={{marginBottom: '12px'}}>
                   <textarea
                      style={styles.resourceInput}
                      value={ex}
                      onChange={(e) => handleListChange("examples", i, e.target.value)}
                      rows={2}
                   />
                 </div>
              ))}
            </div>
          </div>

        </div>

        {/* Full Width: Instructions (now biggest pane) */}
        <div style={{ marginTop: '24px' }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                <label style={styles.label}>Instructions</label>
                <button 
                    onClick={() => setShowPreview(!showPreview)}
                    style={{
                        background: 'none', border: 'none', color: '#007bff', 
                        cursor: 'pointer', fontSize: '12px', fontWeight: 600
                    }}
                >
                    {showPreview ? "Edit" : "Preview"}
                </button>
            </div>
            <div style={{...styles.card, minHeight: '300px'}}>
                {showPreview ? (
                    <div className="markdown-body" style={{fontSize: '14px'}}>
                        <ReactMarkdown>{formState.instructions}</ReactMarkdown>
                    </div>
                ) : (
                    <textarea
                        style={styles.instructionsInput}
                        value={formState.instructions}
                        onChange={(e) => handleChange("instructions", e.target.value)}
                        placeholder="Detailed instructions for students (Markdown supported)..."
                    />
                )}
            </div>
        </div>

        {/* Firefly Button Section */}
        <div style={{ 
            marginTop: '24px', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            background: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)',
            padding: '28px', 
            borderRadius: '20px',
            border: '2px solid #FFCC80',
            boxShadow: '0 4px 20px rgba(255, 152, 0, 0.15)'
        }}>
            <p style={{fontSize: '15px', color: '#E65100', marginBottom: '16px', fontWeight: 600}}>Need a cover image for this assignment?</p>
            <button style={styles.fireflyButton}>
               Generate an assignment image using Firefly!
            </button>
            {formState.imagePrompts.length > 0 && (
                <div style={{marginTop: '14px', fontSize: '13px', color: '#BF360C', fontStyle: 'italic'}}>
                    Suggested prompt: "{formState.imagePrompts[0]}"
                </div>
            )}
        </div>

      </div>

      {/* Fixed Footer CTA */}
      <div style={styles.footer}>
        <button style={styles.assignButton} onClick={handleAssign}>
          Assign to Class
        </button>
      </div>
    </div>
  );
};

// Styles object
const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    background: "linear-gradient(135deg, #E8F5E9 0%, #E3F2FD 50%, #F3E5F5 100%)",
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  header: {
    padding: "20px 24px",
    borderBottom: "none",
    background: "linear-gradient(90deg, #7C4DFF 0%, #448AFF 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 4px 20px rgba(124, 77, 255, 0.3)",
  },
  headerTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 800,
    color: "#fff",
    textShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  badge: {
    background: "linear-gradient(135deg, #FFD740 0%, #FFC400 100%)",
    color: "#5D4037",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "1px",
    boxShadow: "0 4px 12px rgba(255, 196, 0, 0.4)",
    transform: "rotate(-2deg)",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    color: "#5E35B1",
    textAlign: "center",
    padding: "40px",
    background: "radial-gradient(circle at 30% 30%, #E1F5FE 0%, #F3E5F5 50%, #E8F5E9 100%)",
  },
  emptyIcon: {
    fontSize: "64px",
    marginBottom: "20px",
  },
  scrollArea: {
    flex: 1,
    overflowY: "auto",
    padding: "24px",
  },
  fieldGroup: {
    marginBottom: "24px",
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "13px",
    fontWeight: 700,
    textTransform: "uppercase",
    background: "linear-gradient(90deg, #7C4DFF, #00BCD4)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "10px",
    letterSpacing: "1px",
  },
  titleInput: {
    fontSize: "28px",
    fontWeight: 800,
    padding: "12px 0",
    border: "none",
    borderBottom: "3px solid #7C4DFF",
    outline: "none",
    backgroundColor: "transparent",
    color: "#000",
    width: "100%",
  },
  metaRow: {
    display: "flex",
    gap: "12px",
    marginBottom: "24px",
    flexWrap: "wrap",
  },
  pill: {
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 700,
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
    border: "2px solid #fff",
  },
  pillGrade: {
    background: "linear-gradient(135deg, #FFAB40 0%, #FF6D00 100%)",
    color: "#fff",
  },
  pillSubject: {
    background: "linear-gradient(135deg, #69F0AE 0%, #00C853 100%)",
    color: "#1B5E20",
  },
  pillDuration: {
    background: "linear-gradient(135deg, #E040FB 0%, #AA00FF 100%)",
    color: "#fff",
  },
  pillDue: {
    background: "linear-gradient(135deg, #FF5252 0%, #D50000 100%)",
    color: "#fff",
  },
  instructionsInput: {
    width: "100%",
    minHeight: "250px",
    padding: "0",
    border: "none",
    fontSize: "15px",
    lineHeight: "1.7",
    resize: "vertical",
    outline: "none",
    backgroundColor: "transparent",
    fontFamily: "inherit",
    color: "#000",
  },
  fireflyButton: {
    background: "linear-gradient(45deg, #FF6B6B 0%, #FFE66D 50%, #4ECDC4 100%)",
    border: "none",
    borderRadius: "25px",
    padding: "14px 28px",
    color: "#fff",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 6px 20px rgba(255, 107, 107, 0.4)",
    fontSize: "14px",
    textTransform: "uppercase",
    letterSpacing: "1px",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  grid: {
    display: "flex",
    gap: "24px",
    flexWrap: "wrap",
  },
  gridCol: {
    flex: 1,
    minWidth: "250px",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: "20px",
    border: "none",
    padding: "20px",
    boxShadow: "0 8px 32px rgba(124, 77, 255, 0.1)",
    backdropFilter: "blur(10px)",
  },
  listItem: {
    display: "flex",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  bullet: {
    marginRight: "12px",
    color: "#00E676",
    fontWeight: "900",
    fontSize: "20px",
    textShadow: "0 2px 8px rgba(0, 230, 118, 0.4)",
  },
  plainInput: {
    border: "none",
    borderBottom: "2px dashed #E0E0E0",
    width: "100%",
    fontSize: "14px",
    outline: "none",
    padding: "4px 0",
    backgroundColor: "transparent",
    transition: "border-color 0.2s",
    color: "#000",
  },
  resourcesStack: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  resourceCard: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: "16px",
    border: "2px dashed #B388FF",
    padding: "16px",
  },
  resourceHeader: {
    fontSize: "12px",
    fontWeight: 700,
    marginBottom: "8px",
    color: "#7C4DFF",
  },
  resourceInput: {
    width: "100%",
    border: "2px solid #E8EAF6",
    borderRadius: "12px",
    padding: "12px",
    fontSize: "13px",
    marginBottom: "8px",
    resize: "vertical",
    backgroundColor: "#FAFAFA",
    transition: "border-color 0.2s",
    color: "#000",
  },
  promptItem: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#EDE7F6",
    padding: "10px 14px",
    borderRadius: "12px",
    marginBottom: "8px",
    fontSize: "13px",
  },
  footer: {
    padding: "20px 24px",
    background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 20%)",
    display: "flex",
    justifyContent: "flex-end",
  },
  assignButton: {
    background: "linear-gradient(90deg, #7C4DFF 0%, #448AFF 50%, #00BCD4 100%)",
    color: "#fff",
    border: "none",
    borderRadius: "30px",
    padding: "16px 48px",
    fontSize: "16px",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(124, 77, 255, 0.4)",
    textTransform: "uppercase",
    letterSpacing: "2px",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
};

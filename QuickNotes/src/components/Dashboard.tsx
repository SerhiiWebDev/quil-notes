import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Mock data for development
  useEffect(() => {
    const mockNotes: Note[] = [
      {
        id: "1",
        title: "Meeting Notes",
        content: "Discussion about project timeline and deliverables.",
        tags: ["work", "meeting"],
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-01-15T10:00:00Z",
      },
      {
        id: "2",
        title: "Shopping List",
        content: "Milk, bread, eggs, apples",
        tags: ["personal", "shopping"],
        createdAt: "2024-01-14T15:30:00Z",
        updatedAt: "2024-01-14T15:30:00Z",
      },
    ];
    setNotes(mockNotes);
  }, []);

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.some((tag) => note.tags.includes(tag));
    return matchesSearch && matchesTags;
  });

  const allTags = Array.from(new Set(notes.flatMap((note) => note.tags)));

  const handleLogout = () => {
    logout();
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          paddingBottom: "1rem",
          borderBottom: "1px solid #eee",
        }}
      >
        <h1>QuickNotes Dashboard</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span>Welcome, {user?.email}</span>
          <button
            onClick={handleLogout}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Search and Filter */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "1px solid #ddd",
              borderRadius: "4px",
              fontSize: "1rem",
            }}
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem" }}>
            Filter by tags:
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSelectedTags((prev) =>
                    prev.includes(tag)
                      ? prev.filter((t) => t !== tag)
                      : [...prev, tag]
                  );
                }}
                style={{
                  padding: "0.25rem 0.75rem",
                  backgroundColor: selectedTags.includes(tag)
                    ? "#007bff"
                    : "#f8f9fa",
                  color: selectedTags.includes(tag) ? "white" : "#333",
                  border: "1px solid #ddd",
                  borderRadius: "20px",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setShowCreateForm(true)}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          Create New Note
        </button>
      </div>

      {/* Notes List */}
      <div style={{ display: "grid", gap: "1rem" }}>
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "1rem",
              backgroundColor: "white",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h3 style={{ margin: "0 0 0.5rem 0" }}>{note.title}</h3>
            <p style={{ margin: "0 0 1rem 0", color: "#666" }}>
              {note.content}
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: "0.25rem 0.5rem",
                      backgroundColor: "#e9ecef",
                      borderRadius: "12px",
                      fontSize: "0.75rem",
                      color: "#495057",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  onClick={() => setEditingNote(note)}
                  style={{
                    padding: "0.25rem 0.75rem",
                    backgroundColor: "#ffc107",
                    color: "#333",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "0.875rem",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    setNotes((prev) => prev.filter((n) => n.id !== note.id));
                  }}
                  style={{
                    padding: "0.25rem 0.75rem",
                    backgroundColor: "#dc3545",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "0.875rem",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            <div
              style={{
                marginTop: "0.5rem",
                fontSize: "0.75rem",
                color: "#999",
              }}
            >
              Created: {new Date(note.createdAt).toLocaleDateString()} |
              Updated: {new Date(note.updatedAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "#666",
          }}
        >
          No notes found. Create your first note!
        </div>
      )}
    </div>
  );
};

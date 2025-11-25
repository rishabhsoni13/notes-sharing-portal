import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({
    title: "",
    subject: "",
    description: "",
    uploadedBy: ""
  });
  const [file, setFile] = useState(null);
  const [filterSubject, setFilterSubject] = useState("");

  const API_URL = "/api/notes";

  const fetchNotes = async () => {
    try {
      const res = await axios.get(API_URL);
      setNotes(res.data);
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("subject", form.subject);
    formData.append("description", form.description);
    formData.append("uploadedBy", form.uploadedBy);
    formData.append("file", file);

    try {
      await axios.post(API_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setForm({
        title: "",
        subject: "",
        description: "",
        uploadedBy: ""
      });
      setFile(null);
      e.target.reset();
      fetchNotes();
    } catch (error) {
      console.error("Error uploading note:", error);
      alert("Error uploading note");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchNotes();
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const filteredNotes = notes.filter((note) =>
    filterSubject
      ? note.subject.toLowerCase().includes(filterSubject.toLowerCase())
      : true
  );

  return (
    <div className="container">
      <h1 className="title">📚 Notes Sharing Portal</h1>

      <section className="card">
        <h2>Upload New Note</h2>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Subject</label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="2"
            />
          </div>

          <div className="form-group">
            <label>Your Name</label>
            <input
              type="text"
              name="uploadedBy"
              value={form.uploadedBy}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>File</label>
            <input type="file" onChange={handleFileChange} required />
          </div>

          <button type="submit" className="btn">
            Upload
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Available Notes</h2>

        <div className="filter">
          <input
            type="text"
            placeholder="Filter by subject..."
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
          />
        </div>

        {filteredNotes.length === 0 ? (
          <p>No notes found.</p>
        ) : (
          <ul className="notes-list">
            {filteredNotes.map((note) => (
              <li key={note._id} className="note-item">
                <h3>{note.title}</h3>
                <p>
                  <strong>Subject:</strong> {note.subject}
                </p>
                {note.description && <p>{note.description}</p>}
                <p className="meta">
                  Uploaded by <b>{note.uploadedBy}</b> on{" "}
                  {new Date(note.createdAt).toLocaleString()}
                </p>
                <div className="actions">
                  <a
                    href={note.filePath.startsWith("http")
                      ? note.filePath
                      : `http://localhost:5000${note.filePath}`}
                    target="_blank"
                    rel="noreferrer"
                    className="link"
                  >
                    View / Download
                  </a>
                  <button
                    onClick={() => handleDelete(note._id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default App;

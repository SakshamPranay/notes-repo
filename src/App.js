import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import "./App.css";

// 🔥 CHANGE THIS
const API_URL = "https://your-backend.onrender.com";

function App() {
  const [activeTab, setActiveTab] = useState("browse");
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [filterSemester, setFilterSemester] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadSubject, setUploadSubject] = useState("");
  const [uploadSemester, setUploadSemester] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // ================= FETCH NOTES =================
  const getNotes = async () => {
    try {
      const res = await axios.get(`${API_URL}/notes`);
      setNotes(res.data || []);
    } catch (error) {
      console.log("Backend connection check needed");
    }
  };

  useEffect(() => {
    getNotes();
  }, []);

  // ================= DRAG DROP =================
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  // ================= UPLOAD =================
  const uploadFile = async () => {
    if (!file) return setUploadStatus("Please select a file");
    if (!uploadSubject.trim()) return setUploadStatus("Enter subject");
    if (!uploadSemester.trim()) return setUploadStatus("Select semester");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject", uploadSubject);
    formData.append("uploader", "KIET IT Student");
    formData.append("semester", uploadSemester);

    try {
      setUploadStatus("Uploading...");
      await axios.post(`${API_URL}/upload`, formData);
      setUploadStatus("Uploaded successfully!");
      setFile(null);
      setUploadSubject("");
      setUploadSemester("");
      setUploadDescription("");
      setTimeout(() => setUploadStatus(""), 3000);
      getNotes();
    } catch (error) {
      console.error(error);
      setUploadStatus("Upload failed. Please try again.");
    }
  };

  // ================= DOWNLOAD FIX =================
  const handleDownload = (url) => {
    if (!url) return;
    window.open(url, "_blank"); // ✅ FIXED
  };

  // ================= FILTER =================
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchSearch =
        !search.trim() ||
        note.subject?.toLowerCase().includes(search.toLowerCase()) ||
        note.uploader?.toLowerCase().includes(search.toLowerCase());

      const matchSemester =
        !filterSemester || note.semester === filterSemester;

      const matchSubject =
        !filterSubject || note.subject === filterSubject;

      return matchSearch && matchSemester && matchSubject;
    });
  }, [notes, search, filterSemester, filterSubject]);

  const uniqueSemesters = [...new Set(notes.map((n) => n.semester))];
  const uniqueSubjects = [...new Set(notes.map((n) => n.subject))];

  return (
    <div className="app-shell">
      {/* HEADER */}
      <header className="modern-header">
        <div className="header-container">
          <div className="header-left">
            <img src="/logo-kiet-ghaziabad.webp" alt="KIET Logo" className="kiet-logo" />
            <div className="header-branding">
              <h1>KIET UNIVERSITY</h1>
              <p className="university-subtitle">Ghaziabad</p>
            </div>
          </div>
        </div>
      </header>

      {/* NAV */}
      <nav className="modern-nav">
        <div className="nav-container">
          <button
            className={`nav-tab ${activeTab === "browse" ? "active" : ""}`}
            onClick={() => setActiveTab("browse")}
          >
            Browse Notes
          </button>
          <button
            className={`nav-tab ${activeTab === "upload" ? "active" : ""}`}
            onClick={() => setActiveTab("upload")}
          >
            Upload Notes
          </button>
        </div>
      </nav>

      <main className="main-content">
        {/* ================= BROWSE ================= */}
        {activeTab === "browse" && (
          <div className="page browse-page">
            <h2>Browse Study Materials</h2>

            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />

            <div className="filters-container">
              <select onChange={(e) => setFilterSemester(e.target.value)}>
                <option value="">All Semesters</option>
                {uniqueSemesters.map((sem) => (
                  <option key={sem}>{sem}</option>
                ))}
              </select>

              <select onChange={(e) => setFilterSubject(e.target.value)}>
                <option value="">All Subjects</option>
                {uniqueSubjects.map((subj) => (
                  <option key={subj}>{subj}</option>
                ))}
              </select>
            </div>

            <div className="notes-grid">
              {filteredNotes.map((note, index) => (
                <div key={index} className="note-card">
                  <h3>{note.subject}</h3>
                  <p>{note.semester}</p>
                  <p>{note.uploader}</p>

                  <button
                    onClick={() => handleDownload(note.file_url)}
                    className="download-button"
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= UPLOAD ================= */}
        {activeTab === "upload" && (
          <div className="page upload-page">
            <h2>Upload Notes</h2>

            <div
              className={`drag-drop-area ${dragActive ? "active" : ""}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
            >
              <input type="file" onChange={handleFileSelect} />
            </div>

            {file && <p>Selected: {file.name}</p>}

            <input
              type="text"
              placeholder="Subject"
              value={uploadSubject}
              onChange={(e) => setUploadSubject(e.target.value)}
            />

            <select
              value={uploadSemester}
              onChange={(e) => setUploadSemester(e.target.value)}
            >
              <option value="">Select Semester</option>
              <option>Semester 1</option>
              <option>Semester 2</option>
              <option>Semester 3</option>
              <option>Semester 4</option>
              <option>Semester 5</option>
              <option>Semester 6</option>
              <option>Semester 7</option>
              <option>Semester 8</option>
            </select>

            <button onClick={uploadFile}>Upload</button>

            {uploadStatus && <p>{uploadStatus}</p>}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="modern-footer">
        <p>&copy; 2026 KIET IT Notes Hub</p>
      </footer>
    </div>
  );
}

export default App;

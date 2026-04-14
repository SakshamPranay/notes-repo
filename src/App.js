import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import "./App.css";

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

  const getNotes = async () => {
    try {
      const res = await axios.get("http://localhost:3000/notes");
      setNotes(res.data || []);
    } catch (error) {
      console.log("Backend connection check needed");
    }
  };

  useEffect(() => {
    getNotes();
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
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

  const uploadFile = async () => {
    if (!file) {
      setUploadStatus("Please select a file");
      return;
    }
    if (!uploadSubject.trim()) {
      setUploadStatus("Please enter a subject");
      return;
    }
    if (!uploadSemester.trim()) {
      setUploadStatus("Please select a semester");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject", uploadSubject);
    formData.append("uploader", "KIET IT Student");
    formData.append("semester", uploadSemester);

    try {
      setUploadStatus("Uploading...");
      await axios.post("http://localhost:3000/upload", formData);
      setUploadStatus("Uploaded successfully!");
      setFile(null);
      setUploadSubject("");
      setUploadSemester("");
      setUploadDescription("");
      setTimeout(() => setUploadStatus(""), 3000);
      getNotes();
    } catch (error) {
      setUploadStatus("Upload failed. Please try again.");
    }
  };

  const handleDownload = (fileUrl, fileName) => {
    if (!fileUrl) return;
    
    // Extract filename from file_url or use provided fileName
    const urlFileName = fileUrl.split('/').pop().split('?')[0];
    const downloadFileName = fileName || urlFileName || 'notes';
    
    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = downloadFileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchSearch = !search.trim() || 
        note.subject?.toLowerCase().includes(search.toLowerCase()) ||
        note.uploader?.toLowerCase().includes(search.toLowerCase());
      
      const matchSemester = !filterSemester || note.semester === filterSemester;
      const matchSubject = !filterSubject || note.subject === filterSubject;
      
      return matchSearch && matchSemester && matchSubject;
    });
  }, [notes, search, filterSemester, filterSubject]);

  const uniqueSemesters = [...new Set(notes.map(note => note.semester))];
  const uniqueSubjects = [...new Set(notes.map(note => note.subject))];

  return (
    <div className="app-shell">
      <header className="modern-header">
        <div className="header-container">
          <div className="header-left">
            <img src="/logo-kiet-ghaziabad.webp" alt="KIET Logo" className="kiet-logo" />
            <div className="header-branding">
              <h1>KIET UNIVERSITY</h1>
              <p className="university-subtitle">Ghaziabad</p>
            </div>
          </div>
          <nav className="header-nav">
            <a href="http://lms.kiet.edu/moodle/" target="_blank" rel="noopener noreferrer" className="nav-link">KIET ERP PORTAL</a>
            <a href="https://www.kiet.edu/#/Home" target="_blank" rel="noopener noreferrer" className="nav-link">KIET</a>
            <a href="https://aktu.ac.in/" target="_blank" rel="noopener noreferrer" className="nav-link">AKTU</a>
            <a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer" className="nav-link">AICTE</a>
            <a href="http://lms.kiet.edu/moodle/course/index.php?categoryid=722" target="_blank" rel="noopener noreferrer" className="nav-link">Courses <span className="dropdown-arrow">▼</span></a>
          </nav>
        </div>
      </header>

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

      <main className="main-content" style={{backgroundImage: 'url(/kiet-banner.webp)', backgroundSize: 'cover', backgroundPosition: 'center 60%', backgroundAttachment: 'fixed', backgroundRepeat: 'no-repeat'}}>
        {activeTab === "browse" && (
          <div className="page browse-page">
            <div className="page-header">
              <h2>Browse Study Materials</h2>
              <p>Search through thousands of notes from your batch</p>
            </div>

            <div className="search-container">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  placeholder="Search by subject or uploader..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="search-input"
                />
              </div>
            </div>

            <div className="filters-container">
              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                className="filter-select"
              >
                <option value="">All Semesters</option>
                {uniqueSemesters.map((sem) => (
                  <option key={sem} value={sem}>{sem}</option>
                ))}
              </select>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="filter-select"
              >
                <option value="">All Subjects</option>
                {uniqueSubjects.map((subj) => (
                  <option key={subj} value={subj}>{subj}</option>
                ))}
              </select>
            </div>

            <div className="notes-grid">
              {filteredNotes.length > 0 ? (
                filteredNotes.map((note, index) => (
                  <div key={index} className="note-card">
                    <div className="card-header">
                      <div className="card-title">{note.subject || "Untitled"}</div>
                      <div className="card-badge">{note.semester}</div>
                    </div>
                    <div className="card-body">
                      <p className="card-uploader">By {note.uploader}</p>
                      {note.file_url && (
                        <button 
                          onClick={() => handleDownload(note.file_url, note.subject)}
                          className="download-button"
                        >
                          Download
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No notes found. Try adjusting your filters or search!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "upload" && (
          <div className="page upload-page">
            <div className="page-header">
              <h2>Share Your Notes</h2>
              <p>Help your classmates by uploading study materials</p>
            </div>

            <div className="upload-card">
              <div
                className={`drag-drop-area ${dragActive ? "active" : ""}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="drag-drop-content">
                  <div className="upload-icon"></div>
                  <h3>Drag and drop your file here</h3>
                  <p>or</p>
                  <label className="file-select-label">
                    <input
                      type="file"
                      onChange={handleFileSelect}
                      className="file-input"
                    />
                    <span className="browse-text">Browse Files</span>
                  </label>
                  <p className="file-info">PDF, DOC, DOCX up to 50MB</p>
                </div>
              </div>

              {file && (
                <div className="selected-file">
                  <span>File selected: {file.name}</span>
                </div>
              )}

              <div className="form-group">
                <label>Subject Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Data Structures, Web Development"
                  value={uploadSubject}
                  onChange={(e) => setUploadSubject(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Semester *</label>
                <select
                  value={uploadSemester}
                  onChange={(e) => setUploadSemester(e.target.value)}
                  className="form-input"
                >
                  <option value="">Select Semester</option>
                  <option value="Semester 1">Semester 1</option>
                  <option value="Semester 2">Semester 2</option>
                  <option value="Semester 3">Semester 3</option>
                  <option value="Semester 4">Semester 4</option>
                  <option value="Semester 5">Semester 5</option>
                  <option value="Semester 6">Semester 6</option>
                  <option value="Semester 7">Semester 7</option>
                  <option value="Semester 8">Semester 8</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  placeholder="Add notes about the content, topics covered, etc."
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  className="form-textarea"
                  rows="3"
                />
              </div>

              {uploadStatus && (
                <div className={`status-message ${uploadStatus.includes("successfully") ? "success" : "error"}`}>
                  {uploadStatus}
                </div>
              )}

              <button className="upload-button" onClick={uploadFile}>
                Upload Notes
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="modern-footer">
        <div className="footer-content">
          <p>&copy; 2026 KIET IT Notes Hub. Study smarter, learn together.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

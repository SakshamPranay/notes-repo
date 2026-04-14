const express = require("express");
const AWS = require("aws-sdk");
const multer = require("multer");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 AWS CONFIG
AWS.config.update({
  region: "us-east-1", // ✅ your region
  accessKeyId: "AKIATCZR4NO4J3XKJ7MN",
  secretAccessKey: "3fcjigDuSIL95A/lq0AoN7NpsuQ6iIFtrvLwHfoj"
});

const s3 = new AWS.S3();
const dynamo = new AWS.DynamoDB.DocumentClient();

// 📂 Multer setup
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 }
});

// =========================
// 📤 UPLOAD API (DEBUG ENABLED)
// =========================
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("STEP 1: Request received");

    if (!req.file) {
      console.log("STEP 2: No file uploaded");
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("STEP 3: File received →", req.file.originalname);

    const file = req.file;
    const { subject, uploader, semester } = req.body;

    const fileName = Date.now() + "-" + file.originalname;

    console.log("STEP 4: Uploading to S3...");

    // 🔥 S3 Upload
    await s3.upload({
      Bucket: "campus-notes-bucket1", // ⚠️ check exact name
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype
    }).promise();

    console.log("STEP 5: Uploaded to S3");

    const item = {
      note_id: Date.now().toString(),
      subject: subject || "Unknown",
      uploader: uploader || "Unknown",
      semester: semester || "Unknown",
      file_url: fileName
    };

    console.log("STEP 6: Saving to DynamoDB...");

    // 🔥 DynamoDB save
    await dynamo.put({
      TableName: "NotesMetadata", // ⚠️ check exact name
      Item: item
    }).promise();

    console.log("STEP 7: Saved to DynamoDB");

    res.json({ message: "Upload successful" });

  } catch (err) {
    console.error("❌ EXACT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// =========================
// 📥 GET NOTES API
// =========================
app.get("/notes", async (req, res) => {
  try {
    const data = await dynamo.scan({
      TableName: "NotesMetadata"
    }).promise();

    const notesWithSignedUrls = data.Items.map((item) => {
      const signedUrl = s3.getSignedUrl("getObject", {
        Bucket: "campus-notes-bucket1",
        Key: item.file_url,
        Expires: 60 * 5
      });

      return {
        ...item,
        file_url: signedUrl
      };
    });

    res.json(notesWithSignedUrls);

  } catch (err) {
    console.error("❌ FETCH ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// =========================
// 🚀 START SERVER
// =========================
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
import cors from "cors";
import express from "express";
import iconv from "iconv-lite";
import multer from "multer";

const app = express();
const upload = multer();

app.use(cors());

// Route to receive multiple CSV uploads
app.post("/upload", upload.array("files"), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).send("No files uploaded");
    }

    // Decode each file and build response
    const decodedFiles = req.files.map((file) => {
      const decodedText = iconv.decode(file.buffer, "win1251");
      return {
        filename: file.originalname,
        content: decodedText,
      };
    });

    res.json(decodedFiles); // send JSON with all decoded files
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing files");
  }
});

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);



// require("dotenv").config();

// const express = require("express");
// const cors = require("cors");
// const morgan = require("morgan");
// const cookieParser = require("cookie-parser");
// const mongoose = require("mongoose");
// const cloudinary = require("cloudinary").v2;
// const Busboy = require("busboy");
// const multer = require("multer")
// const app = express();
// const PORT = process.env.PORT || 8001;

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
//   secure: true,
// });


// morgan.token("body", (req) => (req.body ? JSON.stringify(req.body) : "-"));
// app.use(
//   morgan(
//     ":method :url :status :res[content-length] - :response-time ms :body",
//     {
//       skip: (req) => req.url === "/upload-video", // reduce log spam on video uploads
//     },
//   ),
// );

// app.use(cors()); 
// app.use(express.json({ limit: "10mb" })); // most APIs don’t need 50 MB JSON
// app.use(express.urlencoded({ extended: true, limit: "10mb" }));
// app.use(cookieParser());


// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => console.log("✅ MongoDB Connected"))
//   .catch((err) => {
//     console.error("❌ MongoDB Connection failed", err);
//     process.exit(1);
//   });


// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 600 * 1024 * 1024 }
// });

// app.post("/upload-video", upload.single('video'), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ 
//       success: false, 
//       error: "No file received. Use field 'video'." 
//     });
//   }

//   if (!req.file.mimetype.startsWith('video/')) {
//     return res.status(400).json({ 
//       success: false, 
//       error: "Only video files allowed" 
//     });
//   }

  
//   const uploadStream = cloudinary.uploader.upload_stream(
//     {
//       resource_type: "video",
//       folder: "videos",
//       chunk_size: 6000000,      
//       allowed_formats: ["mp4", "mov", "webm", "avi"],
    
//     },
//     (error, result) => {
//       if (error) {
//         console.error("Cloudinary stream error:", error);
//         if (!res.headersSent) {
//           return res.status(500).json({
//             success: false,
//             error: error.message || "Upload failed",
//             code: error.http_code || "unknown"
//           });
//         }
//         return;
//       }

//       res.status(201).json({
//         success: true,
//         message: "Video uploaded",
//         videoUrl: result.secure_url,
//         public_id: result.public_id,
//         duration: result.duration || "unknown",
//         bytes: result.bytes,
//         format: result.format
//       });
//     }
//   );

//   // Pipe the buffer directly into the stream
//   const bufferStream = require('stream').Readable.from(req.file.buffer);
//   bufferStream.pipe(uploadStream);
// });

// // ────────────────────────────────────────────────
// //               Video Upload Route (500 MB support)
// // ────────────────────────────────────────────────
// app.post("/upload-video", upload.single('video'), async (req, res) => {
//   try {
//     // File check
//     if (!req.file) {
//       return res.status(400).json({ 
//         success: false, 
//         error: "No file received. Use form field name 'video' and select a video file." 
//       });
//     }

//     // Video type check
//     if (!req.file.mimetype.startsWith('video/')) {
//       return res.status(400).json({ 
//         success: false, 
//         error: "Only video files are allowed (mp4, mov, webm, etc.)" 
//       });
//     }

//     // Cloudinary large upload (chunked automatically)
//     const result = await cloudinary.uploader.upload_large(req.file.buffer, {
//       resource_type: "video",
//       folder: "videos",               // optional – organize करेगा
//       chunk_size: 6000000,            // 6 MB chunks – large files के लिए stable
//       allowed_formats: ["mp4", "mov", "webm", "avi", "mkv"],
//       // timeout: 300000,             // optional – 5 min (ms में), जरूरत पड़े तो बढ़ाओ
//       // tags: ["user-upload", "large-video"], // optional
//     });

//     // Success response
//     res.status(201).json({
//       success: true,
//       message: "Video uploaded successfully",
//       videoUrl: result.secure_url,
//       public_id: result.public_id,
//       duration: result.duration || "unknown",
//       bytes: result.bytes,
//       format: result.format,
//       width: result.width,
//       height: result.height
//     });

//   } catch (err) {
//     console.error("Upload error:", err);

//     let errorMsg = "Video upload failed";
//     if (err.message?.includes("413") || err.message?.includes("Request Entity Too Large")) {
//       errorMsg = "File too large – check your Cloudinary plan (Free plan max 100MB)";
//     } else if (err.message?.includes("timeout")) {
//       errorMsg = "Upload timed out – try smaller chunk_size or better network";
//     }

//     res.status(500).json({
//       success: false,
//       error: errorMsg,
//       details: err.message
//     });
//   }
// });
// // ────────────────────────────────────────────────
// //                   Other routes
// // ────────────────────────────────────────────────
// app.get("/", (req, res) => {
//   res.send("🚀 Server is running");
// });

// // 404 handler
// app.use((req, res) => {
//   res.status(404).json({ success: false, message: "Not found" });
// });

// // Global error handler
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({
//     success: false,
//     message: "Internal server error",
//   });
// });

// app.listen(PORT, () => {
//   console.log(`🌐 Server running → http://localhost:${PORT}`);
// });

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const { Readable } = require("stream"); // built-in, no install needed

const app = express();
const PORT = process.env.PORT || 8001;

// ────────────────────────────────────────────────
//               Cloudinary Config
// ────────────────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Quick debug log (remove later)
console.log("Cloudinary config loaded:", {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY ? "present" : "MISSING",
  api_secret: process.env.CLOUDINARY_API_SECRET ? "present" : "MISSING",
});

// ────────────────────────────────────────────────
//                   Middleware
// ────────────────────────────────────────────────
morgan.token("body", (req) => (req.body ? JSON.stringify(req.body) : "-"));
app.use(
  morgan(
    ":method :url :status :res[content-length] - :response-time ms :body",
    { skip: (req) => req.url === "/upload-video" }
  )
);

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// ────────────────────────────────────────────────
//               MongoDB Connection
// ────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Connection failed:", err.message);
    process.exit(1);
  });

// ────────────────────────────────────────────────
//               Multer for file upload
// ────────────────────────────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 600 * 1024 * 1024 }, // 600 MB
});

// ────────────────────────────────────────────────
//               Video Upload Route
// ────────────────────────────────────────────────
app.post("/upload-video", upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: "No file received. Use form field name 'video'.",
    });
  }

  if (!req.file.mimetype.startsWith("video/")) {
    return res.status(400).json({
      success: false,
      error: "Only video files allowed (mp4, mov, webm, etc.)",
    });
  }

  const uploadStream = cloudinary.uploader.upload_stream(
    {
      resource_type: "video",
      folder: "videos",
      chunk_size: 6000000, // 6 MB chunks – good for large files
      allowed_formats: ["mp4", "mov", "webm", "avi"],
    },
    (error, result) => {
      if (error) {
        console.error("Cloudinary upload error:", error);
        return res.status(500).json({
          success: false,
          error: error.message || "Upload failed",
          code: error.http_code || "unknown",
          details: error,
        });
      }

      res.status(201).json({
        success: true,
        message: "Video uploaded successfully",
        videoUrl: result.secure_url,
        public_id: result.public_id,
        duration: result.duration || "unknown",
        bytes: result.bytes,
        format: result.format,
      });
    }
  );

  // Pipe buffer to stream
  const bufferStream = Readable.from(req.file.buffer);
  bufferStream.pipe(uploadStream);
});


app.get("/video/:publicId", async (req, res) => {
  const { publicId } = req.params;

  if (!publicId) {
    return res.status(400).json({
      success: false,
      error: "publicId is required in URL (e.g. /video/videos/myvideo123)",
    });
  }

  try {
    // Cloudinary Admin API - resource details
    const result = await cloudinary.api.resource(publicId, {
      resource_type: "video",     // important for videos
      type: "upload",             // default uploaded assets
      // tags: true,              // optional
      // context: true,           // optional
      // colors: false,           // not needed for video
      // max_results: 1           // not applicable here
    });

    res.status(200).json({
      success: true,
      data: {
        public_id: result.public_id,
        secure_url: result.secure_url,
        url: result.url,
        format: result.format,
        bytes: result.bytes,
        duration: result.duration,
        width: result.width,
        height: result.height,
        created_at: result.created_at,
        version: result.version,
        resource_type: result.resource_type,
        // Add more fields if needed: result.tags, result.metadata, etc.
      },
    });
  } catch (error) {
    console.error("Cloudinary get resource error:", error);

    let errMsg = "Failed to fetch video details";
    let status = 500;

    if (error.message?.includes("Resource not found")) {
      errMsg = "Video not found with this public_id";
      status = 404;
    } else if (error.http_code === 401 || error.http_code === 403) {
      errMsg = "Cloudinary authentication failed - check API keys";
      status = 401;
    }

    res.status(status).json({
      success: false,
      error: errMsg,
      details: error.message || error,
    });
  }
});

// ────────────────────────────────────────────────
//               Other routes
// ────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("🚀 Server is running");
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error:", err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`🌐 Server running → http://localhost:${PORT}`);
});
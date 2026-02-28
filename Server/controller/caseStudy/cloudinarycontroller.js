const cloudinary = require("cloudinary").v2;
const Busboy = require("busboy");

cloudinary.config({
  cloud_name: "Ydqs9qra7x",
  api_key: "428765481652129",
  api_secret: "wB7JG82mA-FqvbICu09v5UfxVrY",
});

app.post("/upload-video", (req, res) => {
  const busboy = Busboy({ headers: req.headers });

  busboy.on("file", (fieldname, file, filename) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "video",
      },
      (error, result) => {
        if (error) {
          return res.status(500).json({ error: error.message });
        }
        return res.json({
          success: true,
          videoUrl: result.secure_url,
        });
      }
    );

    // Direct stream pipe to Cloudinary
    file.pipe(uploadStream);
  });

  req.pipe(busboy);
});
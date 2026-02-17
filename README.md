# Manga-Verse 📚

A web application for uploading and browsing manga with cover images.

## Features
- Upload manga with title, description, and cover image
- Browse all uploaded manga
- Responsive design
- Persistent data storage
- File validation and security

## Local Development

### Prerequisites
- Node.js 14+
- npm

### Installation
```bash
npm install
npm start
```

Visit `http://localhost:3000` in your browser.

## Deployment to Google Cloud Run

### Prerequisites
- Google Cloud Account (free tier available)
- Google Cloud CLI installed

### Steps

1. **Create a Google Cloud Project:**
   - Go to https://console.cloud.google.com/
   - Create a new project
   - Enable Cloud Run API

2. **Install Google Cloud CLI:**
   ```bash
   # On macOS
   brew install google-cloud-cli
   
   # On Linux/Windows
   # Follow: https://cloud.google.com/sdk/docs/install
   ```

3. **Authenticate:**
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```

4. **Deploy:**
   ```bash
   gcloud run deploy manga-verse \
     --source . \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

5. **View your app:**
   - The command will output a URL like `https://manga-verse-XXXXX.a.run.app`

## Environment Variables

Currently, the app works with defaults. To customize:
- Port: Set via `PORT` environment variable (defaults to 3000)

## File Size Limits

- Maximum upload size: 5MB per image
- Allowed formats: JPEG, PNG, GIF, WebP

## Data Storage

- Manga metadata is stored in `mangas.json`
- Images are stored in `public/uploads/` directory

## API Endpoints

- `GET /api/manga` - Get all manga
- `POST /api/upload` - Upload new manga (requires multipart form data)

## Troubleshooting

**Issue:** "Cannot find module"
- Solution: Run `npm install`

**Issue:** Port already in use
- Solution: Change PORT env var or kill process using port 3000

**Issue:** Upload fails
- Check file size (max 5MB)
- Verify file format (JPEG, PNG, GIF, WebP only)

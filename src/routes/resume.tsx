import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  FileText,
  FolderOpen,
  Info,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useRef, useState } from "react";
import { supabase } from "../supabase";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "My Resume | AI Interviewer" },
      { name: "description", content: "Manage your resume securely." },
      { property: "og:title", content: "My Resume | AI Interviewer" },
      { property: "og:description", content: "Manage your interview resume." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResumePage,
});

// Extract selectable text from every page of a PDF.
async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");

  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;

  try {
    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");

      pageTexts.push(pageText);
      page.cleanup();
    }

    return pageTexts.join("\n\n").replace(/\s+/g, " ").trim();
    } finally {
    await loadingTask.destroy();
  }
}

function ResumePage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  function chooseFile(candidate: File | undefined) {
    if (!candidate) return;

    if (
      candidate.type !== "application/pdf" &&
      !candidate.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Choose a PDF file. Nothing was uploaded.");
      return;
    }

    if (candidate.size > 10 * 1024 * 1024) {
      setMessage("File size must be below 10 MB.");
      return;
    }

    setMessage("");
    setUploaded(false);
    setFile(candidate);
  }

  async function uploadResume() {
    if (!file || loading) return;

    setLoading(true);
    setMessage("Extracting text from your resume...");

    let uploadedPath = "";

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please sign in before uploading your resume.");
      }

      const userId = userData.user.id;

      // Step 1: Extract PDF text.
      const extractedText = await extractPdfText(file);

      if (!extractedText) {
        throw new Error(
          "No readable text was found in this PDF. Please upload a text-based PDF rather than a scanned image."
        );
      }

      // Step 2: Upload the original PDF to private Supabase Storage.
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userId}/${Date.now()}-${safeName}`;

      setMessage("Uploading your resume securely...");

      const { error: storageError } = await supabase.storage
        .from("candidate-resumes")
        .upload(filePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (storageError) throw storageError;

      uploadedPath = filePath;

      // Step 3: Save the extracted text and file details in Supabase.
      const { error: databaseError } = await supabase
        .from("resumes")
        .insert({
          user_id: userId,
          file_name: file.name,
          file_path: filePath,
          extracted_text: extractedText,
        });

      if (databaseError) throw databaseError;

      setUploaded(true);
      setMessage(
        `Resume uploaded successfully! Extracted ${extractedText.length.toLocaleString()} characters.`
      );
    } catch (error) {
      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from("candidate-resumes")
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("Could not clean up uploaded PDF:", cleanupError);
        }
      }

      console.error("Resume processing failed:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Resume upload and processing failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <header className="page-intro">
        <div>
          <div className="eyebrow">YOUR MATERIALS</div>
          <h1>My Resume</h1>
          <p>
            Keep a resume close by for more relevant interview practice.
            Your PDF is stored securely in your private account.
          </p>
        </div>
        <span className="sample-tag sample-tag-soft">
          {uploaded ? "UPLOADED" : "SECURE STORAGE"}
        </span>
      </header>

      <div className="sample-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Your resume stays private.</strong> It is uploaded to your
          private Supabase storage.
        </span>
      </div>

      <section className="surface-card resume-upload-card">
        <div className="section-title-row">
          <div>
            <div className="eyebrow">RESUME LIBRARY</div>
            <h2>{file ? "Selected resume" : "Add a resume"}</h2>
          </div>
          {file && (
            <span className="status-chip">
              <Check size={13} /> {uploaded ? "Uploaded" : "Selected"}
            </span>
          )}
        </div>

        <div
          className="drop-zone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            chooseFile(event.dataTransfer.files.item(0) ?? undefined);
          }}
        >
          <div className="drop-icon">
            <UploadCloud size={22} aria-hidden="true" />
          </div>

          <h3>{file ? file.name : "Drop a PDF here"}</h3>

          <p>
            {file
              ? `${(file.size / 1024).toFixed(0)} KB · PDF selected`
              : "PDF format · Maximum size 10 MB"}
          </p>

          <input
            ref={fileInput}
            className="visually-hidden"
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Choose a resume PDF"
            onChange={(event) =>
              chooseFile(event.currentTarget.files?.[0])
            }
          />

          <button
            type="button"
            className="button button-outline"
            disabled={loading}
            onClick={() => fileInput.current?.click()}
          >
            <FolderOpen size={15} />
            {file ? "Replace file" : "Browse files"}
          </button>

          {message && (
            <p
              className={uploaded ? "form-success" : "form-error"}
              role="status"
            >
              {message}
            </p>
          )}
        </div>

        {file ? (
          <div className="file-summary">
            <div className="file-icon">
              <FileText size={18} />
            </div>

            <div className="file-meta">
              <strong>{file.name}</strong>
              <span>
                {uploaded
                  ? "Saved in your private Supabase storage"
                  : "Ready to upload"}
              </span>
            </div>

            <button
              type="button"
              className="icon-button remove-file"
              aria-label="Remove selected resume"
              disabled={loading}
              onClick={() => {
                setFile(null);
                setUploaded(false);
                setMessage("");
                if (fileInput.current) fileInput.current.value = "";
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ) : (
          <div className="empty-resume">
            <div className="file-icon">
              <FileText size={18} />
            </div>
            <div>
              <strong>No resume selected</strong>
              <span>Select a PDF to begin.</span>
            </div>
          </div>
        )}

        {file && !uploaded && (
          <div className="page-actions">
            <button
              type="button"
              className="button button-gold"
              onClick={uploadResume}
              disabled={loading}
            >
              <UploadCloud size={16} />
              {loading ? "Processing resume..." : "Upload resume"}
            </button>
          </div>
        )}
      </section>

      <section className="info-panel">
        <div className="info-panel-icon">
          <Info size={17} />
        </div>
        <div>
          <strong>How your resume will help</strong>
          <p>
            Your resume text is extracted and stored securely. DevaHire AI
            will use your actual skills, projects and experience to
            generate personalised interview questions.
          </p>
        </div>
      </section>

      <div className="page-actions">
        <Link className="button button-muted" to="/">
          Back to dashboard
        </Link>
        <Link className="button button-gold" to="/start-interview">
          Continue to interview setup <RefreshCw size={14} />
        </Link>
      </div>
    </div>
  );
}

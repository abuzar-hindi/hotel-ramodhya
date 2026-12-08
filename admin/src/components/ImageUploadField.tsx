"use client";

import { useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { adminApi } from "@/lib/api-client";
import type { MediaRef } from "@/lib/types";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/avif";
const ALLOWED_MIME_SET = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_CLIENT_BYTES = 5 * 1024 * 1024;

function validateClientImageFile(file: File): string | null {
  if (!ALLOWED_MIME_SET.has(file.type)) {
    return `"${file.name}" is not a supported format. Please choose JPEG, PNG, WebP, or AVIF.`;
  }
  if (file.size === 0 || file.size > MAX_CLIENT_BYTES) {
    return `"${file.name}" must be between 1 byte and 5 MB.`;
  }
  return null;
}

interface SingleImageUploadFieldProps {
  label: string;
  value: MediaRef | null;
  onChange: (next: MediaRef | null) => void;
  onTrackUpload?: (publicId: string) => void;
  allowRemove?: boolean;
  defaultAlt?: string;
}

export function SingleImageUploadField({
  label,
  value,
  onChange,
  onTrackUpload,
  allowRemove = false,
  defaultAlt = "",
}: SingleImageUploadFieldProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastFileRef = useRef<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const performUpload = async (file: File) => {
    const validationErr = validateClientImageFile(file);
    if (validationErr) {
      lastFileRef.current = null;
      setError(validationErr);
      return;
    }

    lastFileRef.current = file;
    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const uploaded = await adminApi.uploadImage(file, (pct) => {
        setProgress(pct);
      });
      if (uploaded.publicId) {
        onTrackUpload?.(uploaded.publicId);
      }
      onChange({
        url: uploaded.secureUrl,
        publicId: uploaded.publicId,
        alt: value?.alt || defaultAlt || file.name.replace(/\.[^.]+$/, ""),
        width: uploaded.width,
        height: uploaded.height,
      });
      lastFileRef.current = null;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    void performUpload(file);
  };

  return (
    <div className="field">
      <label htmlFor={inputId} className="field__label">
        {label}
      </label>

      <div className="upload-single-box">
        {value?.url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={value.url}
            alt={value.alt || label}
            className="upload-single-box__preview"
          />
        ) : (
          <div className="upload-single-box__empty">No image selected</div>
        )}

        <div className="upload-single-box__controls">
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept={ACCEPTED_TYPES}
            onChange={handleFileChange}
            className="sr-only-input"
            disabled={uploading}
          />

          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading
              ? `Uploading (${progress}%)...`
              : value?.url
              ? "Replace Image"
              : "Choose Image"}
          </button>

          {allowRemove && value?.url && !uploading ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onChange(null)}
            >
              Remove
            </button>
          ) : null}

          {error && lastFileRef.current && !uploading ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (lastFileRef.current) {
                  void performUpload(lastFileRef.current);
                }
              }}
            >
              Retry Upload
            </button>
          ) : null}

          <span className="field__hint">
            JPEG, PNG, WebP or AVIF up to 5 MB
          </span>
        </div>
      </div>

      {uploading ? (
        <div
          className="upload-progress"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="upload-progress__bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      {error ? (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      ) : null}
    </div>
  );
}

interface MultiImageUploadFieldProps {
  label: string;
  items: MediaRef[];
  onChange: (next: MediaRef[]) => void;
  onTrackUpload?: (publicId: string) => void;
  defaultAltPrefix?: string;
  renderExtraFields?: (item: MediaRef, index: number) => ReactNode;
}

export function MultiImageUploadField({
  label,
  items,
  onChange,
  onTrackUpload,
  defaultAltPrefix = "Hotel Ramodhya",
  renderExtraFields,
}: MultiImageUploadFieldProps) {
  const inputId = useId();
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replaceIndexRef = useRef<number | null>(null);
  const failedRetryRef = useRef<{ files: File[]; replaceIdx: number | null }>({
    files: [],
    replaceIdx: null,
  });

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const uploadFiles = async (files: File[], replaceIdx: number | null) => {
    if (files.length === 0) return;

    for (const file of files) {
      const validationErr = validateClientImageFile(file);
      if (validationErr) {
        failedRetryRef.current = { files: [], replaceIdx: null };
        setError(validationErr);
        return;
      }
    }

    setUploading(true);
    setProgress(0);
    setError(null);
    failedRetryRef.current = { files: [], replaceIdx: null };

    let nextItems = [...items];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      try {
        const uploaded = await adminApi.uploadImage(file, (pct) => {
          const overall = Math.round(((i + pct / 100) / files.length) * 100);
          setProgress(overall);
        });
        if (uploaded.publicId) {
          onTrackUpload?.(uploaded.publicId);
        }
        const mediaItem: MediaRef = {
          url: uploaded.secureUrl,
          publicId: uploaded.publicId,
          alt:
            replaceIdx !== null && nextItems[replaceIdx]?.alt
              ? nextItems[replaceIdx].alt
              : `${defaultAltPrefix} photo`,
          label:
            replaceIdx !== null
              ? nextItems[replaceIdx]?.label || ""
              : "",
          width: uploaded.width,
          height: uploaded.height,
        };

        if (replaceIdx !== null && i === 0) {
          nextItems[replaceIdx] = mediaItem;
        } else {
          nextItems = [...nextItems, mediaItem];
        }
        onChange(nextItems);
      } catch (err) {
        failedRetryRef.current.files.push(file);
        if (replaceIdx !== null && i === 0) {
          failedRetryRef.current.replaceIdx = replaceIdx;
        }
        setError(err instanceof Error ? err.message : "Image upload failed.");
      }
    }

    setUploading(false);
    setProgress(0);
  };

  const handleAddFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    void uploadFiles(selected, null);
  };

  const handleReplaceFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const idx = replaceIndexRef.current;
    replaceIndexRef.current = null;
    e.target.value = "";
    if (!file || idx === null) return;
    void uploadFiles([file], idx);
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="field">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <label htmlFor={inputId} className="field__label">
          {label} ({items.length})
        </label>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            ref={addInputRef}
            id={inputId}
            type="file"
            accept={ACCEPTED_TYPES}
            multiple
            onChange={handleAddFiles}
            className="sr-only-input"
            disabled={uploading}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            onChange={handleReplaceFile}
            className="sr-only-input"
            disabled={uploading}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={uploading}
            onClick={() => addInputRef.current?.click()}
          >
            {uploading ? `Uploading (${progress}%)...` : "Upload Photos"}
          </button>
          {error && failedRetryRef.current.files.length > 0 && !uploading ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                void uploadFiles(
                  [...failedRetryRef.current.files],
                  failedRetryRef.current.replaceIdx
                )
              }
            >
              Retry Failed
            </button>
          ) : null}
        </div>
      </div>

      <span className="field__hint">
        Select JPEG, PNG, WebP, or AVIF images from your device (max 5 MB each).
      </span>

      {uploading ? (
        <div
          className="upload-progress"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="upload-progress__bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      {error ? (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      ) : null}

      {items.length > 0 ? (
        <div className="gallery-admin-grid">
          {items.map((photo, idx) => (
            <div
              key={`${photo.publicId || photo.url}-${idx}`}
              className="gallery-admin-item"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.alt || `${defaultAltPrefix} ${idx + 1}`}
                className="gallery-admin-item__img"
              />
              <div className="gallery-admin-item__body">
                <input
                  type="text"
                  aria-label={`Photo ${idx + 1} description`}
                  className="input"
                  placeholder="Photo description"
                  value={photo.alt}
                  onChange={(e) => {
                    const next = items.map((item, i) =>
                      i === idx ? { ...item, alt: e.target.value } : item
                    );
                    onChange(next);
                  }}
                />
                {renderExtraFields ? renderExtraFields(photo, idx) : null}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    aria-label={`Move photo ${idx + 1} earlier`}
                    disabled={uploading || idx === 0}
                    onClick={() => moveItem(idx, -1)}
                  >
                    &larr;
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    aria-label={`Move photo ${idx + 1} later`}
                    disabled={uploading || idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                  >
                    &rarr;
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={uploading}
                    onClick={() => {
                      replaceIndexRef.current = idx;
                      replaceInputRef.current?.click();
                    }}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={uploading}
                    onClick={() =>
                      onChange(items.filter((_, i) => i !== idx))
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert--info">No photos uploaded yet.</div>
      )}
    </div>
  );
}

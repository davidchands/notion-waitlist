"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

export default function LogoUpload({ onUpload }) {
  const [preview, setPreview] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0];

      if (!file) return;

      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      onUpload(file); // send file to parent
    },
    [onUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  return preview ? (
    <div className="text-center">
      <img src={preview} alt="Logo preview" className="mx-auto h-40" />
    </div>
  ) : (
    <div
      {...getRootProps()}
      className="border-2 border-dashed p-6 rounded-lg text-center cursor-pointer"
    >
      <input {...getInputProps()} />
      <p>
        {isDragActive
          ? "Drop your logo here..."
          : "Drag & drop your logo, or click to upload"}
      </p>
    </div>
  );
}

"use client";

export const MAX_PDF_SIZE_MB = 5;

export function isAcceptedPdf(file: File): boolean {
  return file.type === "application/pdf";
}

export async function uploadPdfFile(file: File): Promise<string> {
  if (!isAcceptedPdf(file)) throw new Error("Only PDF files are supported");
  if (file.size > MAX_PDF_SIZE_MB * 1024 * 1024) {
    throw new Error(`PDF must be ${MAX_PDF_SIZE_MB}MB or smaller`);
  }

  const signatureResponse = await fetch("/api/cloudinary/signature?resourceType=raw");
  if (!signatureResponse.ok) throw new Error("Sesi berakhir, login ulang");
  const signature = await signatureResponse.json();

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("signature", signature.signature);
  form.append("folder", signature.folder);
  form.append("resource_type", "raw");

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/raw/upload`,
    { method: "POST", body: form }
  );
  if (!uploadResponse.ok) throw new Error("Upload gagal, coba lagi");

  const data = await uploadResponse.json();
  if (typeof data.secure_url !== "string") throw new Error("Upload gagal, coba lagi");
  return data.secure_url;
}

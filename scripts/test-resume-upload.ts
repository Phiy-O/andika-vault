import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

const uploadPdf = read("src/lib/upload-pdf.ts");
const signatureRoute = read("app/api/cloudinary/signature/route.ts");
const cloudinary = read("src/lib/cloudinary.ts");

assert.match(uploadPdf, /application\/pdf/);
assert.match(uploadPdf, /MAX_PDF_SIZE_MB\s*=\s*5/);
assert.match(uploadPdf, /raw\/upload/);
assert.match(uploadPdf, /resource_type.*raw|raw.*resource_type/s);
assert.match(signatureRoute, /resourceType/);
assert.match(signatureRoute, /raw/);
assert.match(signatureRoute, /resourceType = new URL\(request.url\)/);
assert.match(cloudinary, /timestamp/);
assert.match(cloudinary, /folder/);
assert.doesNotMatch(cloudinary, /resourceType\s*,\s*folder/);

console.log("resume upload tests passed");

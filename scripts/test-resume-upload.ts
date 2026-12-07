import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

const uploadPdf = read("src/lib/upload-pdf.ts");
const signatureRoute = read("app/api/cloudinary/signature/route.ts");
const cloudinary = read("src/lib/cloudinary.ts");
const resumeForm = read("components/admin/settings/forms/ResumeCVForm.tsx");
const siteSettings = read("src/lib/validations/site-settings.ts");
const publicShell = read("components/layout/PublicShell.tsx");
const homePage = read("app/page.tsx");
const aboutPage = read("app/about/page.tsx");
const notice = read("components/layout/ResumeUnavailableNotice.tsx");
const cleanup = read("src/lib/cloudinary-cleanup.ts");
const references = read("src/lib/cloudinary-references.ts");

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
assert.match(resumeForm, /uploadPdfFile/);
assert.match(resumeForm, /accept="application\/pdf"/);
assert.match(resumeForm, /updateField\("resumeUrl", ""\)/);
assert.doesNotMatch(resumeForm, /type="url"/);
assert.match(siteSettings, /resumeUrl: safeUrlString/);
assert.match(notice, /Sorry, resume (?:hasn't|hasn&apos;t) been added yet\./);
assert.match(notice, /role="status"/);
assert.match(publicShell, /ResumeUnavailableNotice/);
assert.match(homePage, /resumeUrl/);
assert.doesNotMatch(aboutPage, /resume\/dummy-resume\.pdf/);
assert.match(aboutPage, /resumeUrl \?/);
assert.match(cloudinary, /raw\/upload/);
assert.match(cleanup, /resource_type: resourceType/);

console.log("resume upload tests passed");

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { isResumeAvailable } from "../src/lib/resume";
import { isAcceptedPdf } from "../src/lib/upload-pdf";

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
const resumeLib = fs.existsSync(path.join(root, "src/lib/resume.ts"))
  ? read("src/lib/resume.ts")
  : "";
const cleanup = read("src/lib/cloudinary-cleanup.ts");
assert.match(uploadPdf, /application\/pdf/);
assert.match(uploadPdf, /MAX_PDF_SIZE_MB\s*=\s*5/);
assert.match(uploadPdf, /raw\/upload/);
assert.match(uploadPdf, /resource_type[\s\S]*raw|raw[\s\S]*resource_type/);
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
assert.match(siteSettings, /resumeUrl: ""/);
assert.match(resumeLib, /dummy-resume\.pdf/);
assert.match(resumeLib, /export function isResumeAvailable/);
assert.match(notice, /isResumeAvailable/);
assert.match(publicShell, /ResumeUnavailableNotice/);
assert.match(homePage, /resumeUrl/);
assert.doesNotMatch(aboutPage, /resume\/dummy-resume\.pdf/);
assert.match(aboutPage, /resumeUrl \?/);
assert.match(cloudinary, /raw\/upload/);
assert.match(cleanup, /resource_type: resourceType/);
assert.equal(isResumeAvailable(""), false);
assert.equal(isResumeAvailable(null), false);
assert.equal(isResumeAvailable("/resume/dummy-resume.pdf"), false);
assert.equal(isResumeAvailable("https://res.cloudinary.com/demo/raw/upload/v1/andika-vault/cv.pdf"), true);
assert.equal(isAcceptedPdf(new File(["x"], "cv.pdf", { type: "application/pdf" })), true);
assert.equal(isAcceptedPdf(new File(["x"], "cv.png", { type: "image/png" })), false);

console.log("resume upload tests passed");

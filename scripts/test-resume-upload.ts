import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getResumeHref, isResumeAvailable } from "../src/lib/resume";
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
const resumeCtaExists = fs.existsSync(path.join(root, "components/about/ResumeCta.tsx"));
const resumeCta = resumeCtaExists ? read("components/about/ResumeCta.tsx") : "";
const resumeLib = fs.existsSync(path.join(root, "src/lib/resume.ts"))
  ? read("src/lib/resume.ts")
  : "";
const cleanup = read("src/lib/cloudinary-cleanup.ts");
const resumeRouteExists = fs.existsSync(path.join(root, "app/api/resume/route.ts"));
const resumeRoute = resumeRouteExists ? read("app/api/resume/route.ts") : "";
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
assert.match(siteSettings, /resumeUrl: ""/);
assert.match(resumeLib, /dummy-resume\.pdf/);
assert.match(resumeLib, /export function isResumeAvailable/);
assert.match(resumeCta, /Sorry, resume (?:hasn't|hasn&apos;t) been added yet\./);
assert.match(resumeCta, /role="status"/);
assert.match(resumeCta, /getResumeHref/);
assert.match(resumeCta, /onClick/);
assert.match(resumeCta, /useState/);
assert.doesNotMatch(publicShell, /ResumeUnavailableNotice|ResumeCta/);
assert.doesNotMatch(homePage, /ResumeUnavailableNotice|ResumeCta/);
assert.doesNotMatch(aboutPage, /resume\/dummy-resume\.pdf/);
assert.match(aboutPage, /ResumeCta/);
assert.match(cloudinary, /raw\/upload/);
assert.match(cleanup, /resource_type: resourceType/);
assert.equal(isResumeAvailable(""), false);
assert.equal(isResumeAvailable(null), false);
assert.equal(isResumeAvailable("/resume/dummy-resume.pdf"), false);
assert.equal(isResumeAvailable("https://res.cloudinary.com/demo/raw/upload/v1/andika-vault/cv.pdf"), true);
assert.equal(getResumeHref(""), null);
assert.equal(getResumeHref("/resume/dummy-resume.pdf"), null);
assert.equal(getResumeHref("/resume/cv.pdf"), "/resume/cv.pdf");
assert.equal(
  getResumeHref("https://res.cloudinary.com/demo/raw/upload/v1/andika-vault/cv.pdf"),
  "/api/resume"
);
assert.match(resumeRoute, /private_download_url|getResumeDownloadUrl/);
assert.match(resumeRoute, /publicIdFromUrl/);
assert.match(resumeRoute, /redirect/);
assert.match(resumeRoute, /siteSettingService|siteSettingRepo/);
assert.match(cloudinary, /private_download_url/);
assert.equal(isAcceptedPdf(new File(["x"], "cv.pdf", { type: "application/pdf" })), true);
assert.equal(isAcceptedPdf(new File(["x"], "cv.png", { type: "image/png" })), false);

console.log("resume upload tests passed");

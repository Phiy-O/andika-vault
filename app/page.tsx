import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { WhatsAppFab } from "../components/layout/WhatsAppFab";
import { HomeProjectsSection } from "../components/projects";
import { HomeApproach, HomeCapabilities, HomeContactSection, HomeHero, HomeMilestones, HomeWriting } from "../components/home";
import { skillService, blogPostService, projectService, certificateService } from "@/src/services";
import { getSiteSettings } from "@/src/actions/site-setting";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildPersonSchema,
  buildWebsiteSchema,
} from "@/src/lib/structured-data";
import type { Skill, BlogPost, Project, Certificate } from "@/src/types";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [skills, posts, projects, certificates, settings] = await Promise.all([
    skillService.getVisible(),
    blogPostService.getVisible(),
    projectService.getVisible(),
    certificateService.getVisible(),
    getSiteSettings(),
  ]);

  return (
    <main className="public-view min-h-screen bg-background text-[#1b1b1b]">
      <JsonLd data={[buildWebsiteSchema(settings?.data), buildPersonSchema(settings?.data)]} />
      <Navbar />
      <HomeHero />
      <HomeApproach />
      <HomeProjectsSection projects={projects as Project[]} />
      <HomeCapabilities skills={skills as Skill[]} />
      <HomeWriting posts={posts as BlogPost[]} />
      <HomeMilestones certificates={certificates as Certificate[]} />
      <HomeContactSection email={settings?.data?.email} />
      <Footer />
      <WhatsAppFab />
    </main>
  );
}

import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { WhatsAppFab } from "./WhatsAppFab";
import { ResumeUnavailableNotice } from "./ResumeUnavailableNotice";
import { getSiteSettings } from "@/src/actions/site-setting";

export async function PublicShell({
  children,
  resumeUrl,
}: {
  children: React.ReactNode;
  resumeUrl?: string | null;
}) {
  const configuredResumeUrl = resumeUrl ?? (await getSiteSettings()).data?.resumeUrl;

  return (
    <div id="top" className="public-view">
      <Navbar />
      {children}
      <Footer />
      <WhatsAppFab />
      <ResumeUnavailableNotice resumeUrl={configuredResumeUrl} />
    </div>
  );
}

import { getSiteSettings } from "@/src/actions/site-setting";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildPersonSchema,
  buildWebsiteSchema,
} from "@/src/lib/structured-data";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { WhatsAppFab } from "./WhatsAppFab";

export async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: settings } = await getSiteSettings();

  return (
    <div id="top" className="public-view">
      <JsonLd data={[buildWebsiteSchema(settings), buildPersonSchema(settings)]} />
      <Navbar />
      {children}
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

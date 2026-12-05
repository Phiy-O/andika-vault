import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { WhatsAppFab } from "./WhatsAppFab";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div id="top" className="public-view">
      <Navbar />
      {children}
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

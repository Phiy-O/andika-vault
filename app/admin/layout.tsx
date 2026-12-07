import { AdminMain } from "@/components/admin/AdminMain";
import { AdminNavbar } from "@/components/admin/AdminNavbar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getSiteSettings } from "@/src/actions/site-setting";

// Admin pages are private and must show the current profile settings. Without
// this they are prerendered at build time and the sidebar/navbar keep the
// profile captured during the build, even after settings are saved.
export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: settings } = await getSiteSettings();
  const profile = {
    name: settings?.adminName?.trim() || "Studio Admin",
    role: settings?.adminRole?.trim() || "Content Manager",
    avatarUrl: settings?.adminAvatarUrl?.trim() ?? "",
  };

  return (
    <div className="admin-shell flex min-h-screen bg-background text-foreground">
      <AdminSidebar profile={profile} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminNavbar profile={profile} />
        <AdminMain>{children}</AdminMain>
      </div>
    </div>
  );
}

"use client";

import { SettingsProvider, useSettings } from "./hooks/useSettings";
import { ContactSocialForm } from "./forms/ContactSocialForm";
import { AboutForm } from "./forms/AboutForm";
import { AdminProfileForm } from "./forms/AdminProfileForm";
import { ResumeCVForm } from "./forms/ResumeCVForm";
import { Tabs } from "./ui/Tabs";
import { SettingsFormContent } from "./SettingsFormContent";

function SettingsLoading() {
  return (
    <div className="max-w-5xl mx-auto">
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 border-2 border-foreground bg-surface p-6 font-mono text-[11px] font-bold uppercase tracking-[.08em] shadow-[4px_4px_0_var(--foreground)]"
      >
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
        </svg>
        Memuat pengaturan...
      </div>
    </div>
  );
}

function SettingsWorkspace() {
  const { isLoading } = useSettings();

  // Editors in the form (about arrays, rich text) capture their initial value
  // on mount. Rendering them before the saved settings arrive makes them
  // hydrate from defaults and silently write those defaults back on save.
  if (isLoading) return <SettingsLoading />;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="border-b-2 border-foreground pb-6">
        <h1 className="text-4xl font-bold tracking-[-.04em] text-foreground">
          Pengaturan Situs
        </h1>
        <p className="mt-2 text-base text-muted max-w-2xl">
          Kelola kontak, profil, dan resume yang tampil di halaman publik. Semua perubahan tersimpan secara langsung.
        </p>
      </header>

      <Tabs defaultTab="contact">
        <Tabs.List>
          <Tabs.Trigger tabId="contact">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            Kontak & Sosial
          </Tabs.Trigger>
          <Tabs.Trigger tabId="about">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            Profil / About
          </Tabs.Trigger>
          <Tabs.Trigger tabId="admin-profile">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            Admin Profile
          </Tabs.Trigger>
          <Tabs.Trigger tabId="resume">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Resume / CV
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content>
          <div className="mt-8 space-y-8">
            <Tabs.Panel tabId="contact">
              <ContactSocialForm />
            </Tabs.Panel>
            <Tabs.Panel tabId="about">
              <AboutForm />
            </Tabs.Panel>
            <Tabs.Panel tabId="admin-profile">
              <AdminProfileForm />
            </Tabs.Panel>
            <Tabs.Panel tabId="resume">
              <ResumeCVForm />
            </Tabs.Panel>
          </div>
        </Tabs.Content>
      </Tabs>

      <div className="border-t-2 border-foreground pt-6">
        <SettingsFormContent />
      </div>
    </div>
  );
}

export function SettingsPage() {
  return (
    <SettingsProvider>
      <SettingsWorkspace />
    </SettingsProvider>
  );
}

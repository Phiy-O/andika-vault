"use client";

import { ImageUploader } from "@/components/admin/ImageUploader";
import { useSettings } from "@/components/admin/settings/hooks/useSettings";
import { FormField, InputField } from "../ui/FormField";
import { SectionCard } from "../ui/SectionCard";

export function AdminProfileForm() {
  const { settings, updateField } = useSettings();

  return (
    <SectionCard
      title="Admin Profile"
      description="Informasi yang tampil di sidebar dan navbar admin."
    >
      <InputField
        label="Nama Admin"
        htmlFor="adminName"
        value={settings.adminName}
        onChange={(event) => updateField("adminName", event.target.value)}
      />
      <InputField
        label="Peran Admin"
        htmlFor="adminRole"
        value={settings.adminRole}
        onChange={(event) => updateField("adminRole", event.target.value)}
      />
      <FormField label="Foto Profil Admin" className="md:col-span-2">
        <div className="max-w-44">
          <ImageUploader
            value={settings.adminAvatarUrl}
            onChange={(url) => updateField("adminAvatarUrl", url)}
            label="Upload foto profil"
            aspect="square"
          />
        </div>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Tampil di sidebar dan navbar admin. Profil publik tidak berubah.
        </p>
      </FormField>
    </SectionCard>
  );
}

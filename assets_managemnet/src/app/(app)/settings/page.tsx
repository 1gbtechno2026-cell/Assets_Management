import type { Metadata } from "next";
import { Settings } from "lucide-react";

import { ComingSoon } from "@/components/common/coming-soon";

export const metadata: Metadata = {
  title: "Settings · Assets Management",
};

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={Settings}
      title="Settings"
      description="Coming soon — app-wide preferences and configuration will live here."
    />
  );
}

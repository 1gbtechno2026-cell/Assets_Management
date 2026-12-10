import type { Metadata } from "next";
import { User } from "lucide-react";

import { ComingSoon } from "@/components/common/coming-soon";

export const metadata: Metadata = {
  title: "Profile · Assets Management",
};

export default function ProfilePage() {
  return (
    <ComingSoon
      icon={User}
      title="Profile"
      description="Coming soon — this will show your account details once sign-in is added."
    />
  );
}

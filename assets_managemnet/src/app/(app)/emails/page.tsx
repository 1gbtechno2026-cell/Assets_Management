import type { Metadata } from "next";

import { EmailsView } from "@/features/emails/components/EmailsView";

export const metadata: Metadata = {
  title: "Emails · Assets Management",
};

export default function EmailsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <EmailsView />
    </div>
  );
}

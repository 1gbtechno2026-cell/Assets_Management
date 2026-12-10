import type { Metadata } from "next";
import { CreditCard } from "lucide-react";

import { ComingSoon } from "@/components/common/coming-soon";

export const metadata: Metadata = {
  title: "Cards · Assets Management",
};

export default function CardsPage() {
  return (
    <ComingSoon
      icon={CreditCard}
      title="Cards"
      description="Coming soon — this will track company payment cards as their own feature, separate from the card provider tagged on each email."
    />
  );
}

import { WifiOff } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline — Yay Neighbors",
};

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
          <WifiOff className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">
          You&rsquo;re offline
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          Pages you&rsquo;ve already visited are still available. Connect to the
          internet to see the latest updates from your neighbors.
        </p>
      </div>
    </div>
  );
}

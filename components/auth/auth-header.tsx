import { Home } from "lucide-react";

export function AuthHeader() {
  return (
    <div className="text-center mb-8">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
        <Home className="w-8 h-8 text-primary-foreground" />
      </div>
      <h1 className="text-3xl font-bold text-foreground tracking-tight">Directory</h1>
      <p className="text-muted-foreground mt-1">Your neighborhood, connected</p>
    </div>
  );
}

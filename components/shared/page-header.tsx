import type { ReactNode } from "react";

// Title + description block shared by pages without search/filter controls.
// Geometry matches SearchFilterHeader (44px title row, description right below,
// 24px gap after) so titles and descriptions line up across every page. On
// mobile the title lives in AppShell's top bar, so only the description shows.
interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div>
      <div className="hidden md:flex items-center gap-2 min-h-[44px]">
        <h1 className="text-2xl font-bold text-foreground flex-1 truncate">{title}</h1>
        {actions}
      </div>
      <div className="flex items-start justify-between gap-3 mb-6">
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        {actions && <div className="md:hidden shrink-0 ml-auto">{actions}</div>}
      </div>
    </div>
  );
}

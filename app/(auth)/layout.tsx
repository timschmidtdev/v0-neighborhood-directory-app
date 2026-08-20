import { ClientRootWrapper } from "@/components/client-root-wrapper";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <ClientRootWrapper>{children}</ClientRootWrapper>;
}

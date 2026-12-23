import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-background">
      <div className="fixed right-4 top-4 z-30">
        <ThemeToggle className="rounded-full bg-background/80 shadow-xs backdrop-blur-sm border border-border/50" />
      </div>
      {children}
    </div>
  );
}

import { Construction } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { GoBackButton } from "@/components/go-back-button";

export function UnderConstruction({
  title,
  description,
  backHome,
  goBack,
}: {
  title: string;
  description: string;
  backHome: string;
  goBack: string;
}) {
  return (
    <main className="relative flex min-h-[70vh] flex-1 items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#b95a3a]/10 blur-3xl"
      />

      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-6 flex size-16 items-center justify-center rounded-2xl border border-[#b95a3a]/20 bg-[#b95a3a]/10 text-[#b95a3a]">
          <Construction className="size-8" strokeWidth={1.75} aria-hidden />
        </div>

        <p className="type-caption text-[#b95a3a]">404</p>
        <h1 className="type-section mt-2">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#b95a3a] px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#b95a3a]/30"
          >
            {backHome}
          </Link>
          <GoBackButton label={goBack} />
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center">
      <div className="max-w-md rounded-lg border bg-card p-6 text-center shadow-sm">
        <ShieldAlert className="mx-auto mb-4 size-10 text-destructive" />
        <h1 className="text-xl font-semibold">Acesso restrito</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Seu papel atual não possui permissão para acessar esta área.
        </p>
        <Button asChild className="mt-5">
          <Link href="/app">Voltar ao dashboard</Link>
        </Button>
      </div>
    </section>
  );
}

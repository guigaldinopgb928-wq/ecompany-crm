"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Building2, LockKeyhole, Mail } from "lucide-react";
import { loginAction, type LoginState } from "@/server/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full" size="lg" type="submit" disabled={pending}>
      {pending ? "Entrando..." : "Entrar no CRM"}
    </Button>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="email">
          E-mail
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue="admin@ecompany.local"
            className="pl-9"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="password">
          Senha
        </label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            defaultValue="Ecompany@123"
            className="pl-9"
            required
          />
        </div>
      </div>

      {state.error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </div>
      ) : null}

      <SubmitButton />

      <div className="flex items-start gap-3 rounded-lg border bg-muted/60 p-3 text-sm text-muted-foreground">
        <Building2 className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Acesso seed da Fase 1. MFA, recuperação de acesso e login do portal do cliente entram nas
          próximas fatias com testes próprios.
        </p>
      </div>
    </form>
  );
}

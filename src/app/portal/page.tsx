import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PortalPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <Badge className="mb-2" variant="secondary">
            Fase 4
          </Badge>
          <CardTitle className="text-2xl">Portal do cliente</CardTitle>
          <CardDescription>
            Login separado, aprovações, arquivos, faturas e mensagens serão liberados quando a
            autorização por cliente estiver testada ponta a ponta.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login">Acessar CRM interno</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

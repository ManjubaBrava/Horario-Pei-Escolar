import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-sidebar p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground font-serif text-2xl font-bold shadow-lg">
            P
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold tracking-wide text-sidebar-foreground">
            Gerador de Horários PEI
          </h1>
          <p className="text-[11px] uppercase tracking-[0.3em] text-sidebar-primary/80">
            Gestão de horários escolares
          </p>
        </div>
        <Card className="border-sidebar-border/50 bg-card shadow-2xl">
          <CardHeader>
            <CardTitle className="font-serif text-xl">Bem-vindo de volta</CardTitle>
            <CardDescription>
              Entre com suas credenciais para acessar o sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

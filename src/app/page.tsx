import { redirect } from "next/navigation";

// A página inicial leva direto ao painel (o middleware manda para o login quem não entrou)
export default function Home() {
  redirect("/dashboard");
}

import type { Metadata } from "next";
import { ContentMonthLanding } from "./ContentMonthLanding";

export const metadata: Metadata = {
  title: "Un mes de contenido con IA | EBIA",
  description: "Aprende a convertir una idea en un mes de contenido claro, útil y listo para publicar con ayuda de la IA.",
};

export default function Page() {
  return <ContentMonthLanding />;
}

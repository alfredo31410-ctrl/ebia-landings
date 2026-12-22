import type { Metadata } from "next";
import { PowerPointThankYou } from "./PowerPointThankYou";

export const metadata: Metadata = {
  title: "Último paso | PowerPoint desde Cero",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PowerPointThankYou />;
}

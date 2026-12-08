import type { Metadata } from "next";
import { ContentMonthThankYou } from "../ContentMonthThankYou";

export const metadata: Metadata = { title: "Registro confirmado | Un mes de contenido con IA", robots: { index: false, follow: false } };

export default function Page() { return <ContentMonthThankYou />; }

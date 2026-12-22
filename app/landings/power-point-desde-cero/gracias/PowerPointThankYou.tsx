"use client";

import { useEffect } from "react";
import { Brand } from "@/app/components/Brand";
import { persistAttributionCookie } from "@/lib/attribution";
import { trackMetaEventWhenReady } from "@/lib/integrations/meta-pixel";
import styles from "./thanks.module.css";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/LhQlJ0O8KogLWnYICC0de3";

export function PowerPointThankYou() {
  useEffect(() => {
    persistAttributionCookie();
    return trackMetaEventWhenReady(
      "Lead",
      "power-point-desde-cero",
      {
        content_name:
          "PowerPoint desde Cero: ¡Aprende a crear presentaciones increíbles con IA!",
        content_category: "Cliente potencial",
        status: "confirmed",
        value: 0,
        currency: "MXN",
      },
      "persistent",
      40,
    );
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Brand />
        <span>REGISTRO AL 80%</span>
      </header>
      <section className={styles.content}>
        <p className={styles.kicker}>¡YA CASI TERMINAS!</p>
        <h1>¡Tu registro está al <em>80%!</em></h1>
        <p className={styles.lead}>
          Para completarlo al 100%, entra al grupo oficial de WhatsApp. Ahí recibirás el acceso a la clase y todos los avisos importantes.
        </p>

        <article className={styles.card}>
          <p className={styles.cardKicker}>COMPLETA EL 20% RESTANTE</p>
          <div className={styles.progressLabel}><span>PROGRESO DEL REGISTRO</span><b>80%</b></div>
          <div className={styles.progress} aria-label="Progreso del registro: 80%"><i /></div>
          <h2>Entra al grupo de WhatsApp</h2>
          <p>Ahí recibirás recordatorios, avisos y el enlace para ingresar a la clase en vivo.</p>
          <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer">ENTRAR AL GRUPO DE WHATSAPP <span>→</span></a>
          <small>Se abrirá WhatsApp con el grupo oficial de la clase.</small>
        </article>

        <aside className={styles.event}>
          <span>POWERPOINT + IA</span>
          <p><b>Martes 29 de diciembre de 2026</b><i>·</i>1:00 p. m. (hora CDMX)<i>·</i>En línea y gratuita</p>
          <p>Imparte: Miranda Medina</p>
        </aside>
      </section>
      <footer>© 2026 EBIA · Escuela Básica de Inteligencia Artificial</footer>
    </main>
  );
}

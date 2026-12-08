"use client";

import { useEffect } from "react";
import { Brand } from "@/app/components/Brand";
import { trackMetaEventWhenReady } from "@/lib/integrations/meta-pixel";
import styles from "./thanks.module.css";

export function ContentMonthThankYou() {
  useEffect(() => trackMetaEventWhenReady("Lead", "un-mes-de-contenido", {
    content_name: "Un mes de contenido con IA",
    content_category: "Cliente potencial",
    status: "confirmed",
    value: 0,
    currency: "MXN",
  }, "persistent", 40), []);

  return <main className={styles.page}>
    <header><Brand inverse /><span>UN MES DE CONTENIDO + IA</span></header>
    <section className={styles.card}>
      <div className={styles.copy}><div className={styles.check}>!</div><p>IMPORTANTE · AÚN NO HAS TERMINADO</p><h1>Tu acceso aún no está <em>completo.</em></h1><h2>Te falta un paso obligatorio: unirte al grupo de WhatsApp.</h2><p className={styles.description}>Tus datos ya fueron registrados, pero solo recibirás los recordatorios, materiales y el acceso al taller después de entrar al grupo oficial.</p></div>
      <aside><span>PASO 2 DE 2</span><h2>Entra al grupo oficial de WhatsApp</h2><ol><li><b>01</b> Toca el botón de abajo.</li><li><b>02</b> En WhatsApp, selecciona “Unirme al grupo”.</li><li><b>03</b> Listo: recibirás todo por ahí.</li></ol><a className={styles.whatsappPlaceholder} href="https://chat.whatsapp.com/GnN5Rr59l2p9utxgabE6ze" target="_blank" rel="noopener noreferrer"><span>WHATSAPP</span><strong>ENTRAR AL GRUPO OFICIAL</strong></a><small>Importante: el enlace de acceso se enviará únicamente dentro del grupo.</small></aside>
    </section>
    <footer>© 2026 EBIA · Escuela Básica de Inteligencia Artificial</footer>
  </main>;
}

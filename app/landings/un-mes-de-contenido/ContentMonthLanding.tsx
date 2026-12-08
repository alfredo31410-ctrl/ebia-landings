"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import Script from "next/script";
import { Brand } from "@/app/components/Brand";
import { trackMetaEventWhenReady } from "@/lib/integrations/meta-pixel";
import styles from "./page.module.css";

const outcomes = [
  ["01", "Encuentra una idea central", "Deja de empezar desde una hoja en blanco y define un mensaje que sí conecte."],
  ["02", "Construye tu calendario", "Organiza tus temas con intención para saber qué publicar cada semana."],
  ["03", "Crea sin sonar igual", "Usa la IA para acelerar el proceso sin perder tu voz, experiencia ni criterio."],
];

const roadmap = ["Idea clara", "4 semanas", "Formatos que se adaptan", "Contenido listo para trabajar"];

export function ContentMonthLanding() {
  useEffect(() => trackMetaEventWhenReady("ViewContent", "un-mes-de-contenido", {
    content_name: "Un mes de contenido con IA",
    content_category: "Landing de registro",
  }), []);

  const goToForm = useCallback(() => {
    trackMetaEventWhenReady("InitiateCheckout", "un-mes-de-contenido", {
      content_name: "Un mes de contenido con IA",
      content_category: "Intento de registro",
    }, "session", 1);
    document.getElementById("registro")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return <main className={styles.page}>
    <header className={styles.header}>
      <div className={styles.shell}>
        <Brand inverse />
        <button type="button" onClick={goToForm}>REGISTRARME GRATIS <span>↗</span></button>
      </div>
    </header>

    <section className={styles.hero}>
      <div className={`${styles.shell} ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><i /> TALLER PRÁCTICO · CONTENIDO + IA</p>
          <h1>UN MES DE<br /><em>CONTENIDO</em><br />EN ORDEN.</h1>
          <p className={styles.lead}>Deja de pensar cada día qué publicar. Aprende a organizar un mes de contenido con una ruta clara y el apoyo de la Inteligencia Artificial.</p>
          <div className={styles.heroActions}>
            <button type="button" onClick={goToForm}>REGISTRARME GRATIS <span>→</span></button>
            <a href="#contenido">VER LO QUE VAS A CREAR <span>↓</span></a>
          </div>
          <p className={styles.note}>Registro gratuito · No necesitas ser experto en IA</p>
        </div>
        <div className={styles.visual} aria-label="Calendario de contenido para un mes" role="img">
          <div className={styles.orbit} /><div className={styles.orbitSmall} />
          <div className={styles.calendar}>
            <div className={styles.calendarTop}><span>PLAN DE CONTENIDO</span><strong>01 — 30</strong></div>
            <div className={styles.calendarTitle}>MI MES<br /><em>EN MARCHA</em></div>
            <div className={styles.calendarGrid}>{Array.from({ length: 12 }, (_, index) => <span key={index} className={index === 1 || index === 6 || index === 9 ? styles.activeDay : ""}>{String(index + 1).padStart(2, "0")}</span>)}</div>
            <p><b>✦</b> idea · formato · acción</p>
          </div>
          <div className={`${styles.sticker} ${styles.stickerOne}`}>IDEAS<br />QUE SÍ<br />PUBLICAS</div>
          <div className={`${styles.sticker} ${styles.stickerTwo}`}>IA<br />+ TU VOZ</div>
        </div>
      </div>
    </section>

    <section className={styles.marquee} aria-label="Beneficios"><div className={styles.marqueeTrack}>{Array.from({ length: 4 }, (_, index) => <p key={index} aria-hidden={index > 0}>MENOS BLOQUEO <b>✦</b> MÁS CLARIDAD <b>✦</b> CONTENIDO CON INTENCIÓN <b>✦</b> IDEAS QUE SE VUELVEN ACCIÓN <b>✦</b></p>)}</div></section>

    <section className={styles.problem}>
      <div className={`${styles.shell} ${styles.problemGrid}`}>
        <p className={styles.sectionTag}>SI TE PASA ESTO, ESTE TALLER ES PARA TI</p>
        <h2>Tienes ideas,<br />pero <em>no una ruta.</em></h2>
        <div className={styles.problemList}>
          <p>“Quiero publicar más, pero nunca sé por dónde empezar.”</p><p>“Tengo temas, pero no sé cómo convertirlos en contenido.”</p><p>“Termino publicando cuando puedo, sin continuidad.”</p><p>“La IA me da ideas, pero no sé cuáles usar ni cómo hacerlas mías.”</p>
        </div>
      </div>
    </section>

    <section className={styles.outcomes} id="contenido">
      <div className={styles.shell}>
        <div className={styles.sectionHeading}><p className={styles.sectionTag}>LO QUE VAS A CONSTRUIR</p><h2>Una forma simple de<br /><em>dejar de improvisar.</em></h2></div>
        <div className={styles.outcomeGrid}>{outcomes.map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p><i>↘</i></article>)}</div>
      </div>
    </section>

    <section className={styles.method}>
      <div className={`${styles.shell} ${styles.methodGrid}`}>
        <div><p className={styles.sectionTag}>LA RUTA</p><h2>Una idea bien pensada puede darte <em>mucho más de un post.</em></h2><p className={styles.methodCopy}>En este taller vas a trabajar con una estructura práctica para que cada tema tenga una función y tu contenido avance con intención.</p></div>
        <ol>{roadmap.map((step, index) => <li key={step}><b>0{index + 1}</b><span>{step}</span><i>→</i></li>)}</ol>
      </div>
    </section>

    <section className={styles.instructor}>
      <div className={`${styles.shell} ${styles.instructorGrid}`}>
        <div className={styles.instructorVisual}>
          <div className={styles.instructorShape} />
          <p>CONTENIDO<br />CON INTENCION</p>
          <Image className={styles.instructorImage} src="/landings/un-mes-de-contenido/karla-paola-franco-chavez.png" alt="Karla Paola Franco Chavez, instructora del taller" width={1024} height={1536} sizes="(max-width: 760px) 82vw, 460px" />
        </div>
        <div className={styles.instructorCopy}>
          <p className={styles.sectionTag}>TU GUIA EN ESTE TALLER</p>
          <h2>Aprende con <em>Karla Paola Franco Chavez.</em></h2>
          <p>Una sesion practica para ordenar tus ideas, construir una ruta de contenido y aprovechar la IA sin dejar de sonar como tu.</p>
          <button type="button" onClick={goToForm}>REGISTRARME GRATIS <span>→</span></button>
        </div>
      </div>
    </section>

    <section className={styles.registration}>
      <div className={`${styles.shell} ${styles.registrationGrid}`}>
        <div><p className={styles.sectionTag}>TU PRÓXIMO PASO</p><h2>Empieza a crear con un plan, no con presión.</h2><p>Reserva tu lugar para aprender a construir un mes de contenido que se sienta posible, útil y propio.</p><small>El acceso al taller y los recordatorios se compartirán en el grupo oficial de WhatsApp.</small></div>
        <div id="registro" className="_form_427" />
        <Script src="https://cefincapacitacion.activehosted.com/f/embed.php?id=427" charSet="utf-8" strategy="afterInteractive" />
      </div>
    </section>

    <footer className={styles.footer}><div className={styles.shell}><Brand inverse /><p>Escuela Básica de Inteligencia Artificial</p><small>© 2026 EBIA. Todos los derechos reservados.</small></div></footer>
  </main>;
}

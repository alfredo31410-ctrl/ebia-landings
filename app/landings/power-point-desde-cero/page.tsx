import type { Metadata } from "next";
import Image from "next/image";
import { Brand } from "@/app/components/Brand";
import { PowerPointRegistrationForm } from "./PowerPointRegistrationForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PowerPoint desde Cero | Clase gratuita",
  description:
    "Aprende a crear presentaciones increíbles con PowerPoint e Inteligencia Artificial desde cero, en una clase gratuita en línea.",
};

const learnings = [
  {
    number: "01",
    title: "Empieza con una idea clara",
    copy: "Organiza tu mensaje antes de diseñar para que cada diapositiva tenga un propósito.",
  },
  {
    number: "02",
    title: "Diseña diapositivas que se entienden",
    copy: "Usa jerarquía, color e imágenes para comunicar sin saturar tu presentación.",
  },
  {
    number: "03",
    title: "Acelera tu proceso con IA",
    copy: "Convierte ideas, textos y estructuras en un punto de partida útil en minutos.",
  },
] as const;

export default function PowerPointDesdeCeroPage() {
  return (
    <main className={styles.page}>
      <div className={styles.liveBar}>CLASE GRATUITA EN LÍNEA · MARTES 29 DE DICIEMBRE · 1:00 P. M. CDMX</div>
      <header className={styles.header}>
        <Brand />
        <a className={styles.headerCta} href="#formulario">REGISTRARME GRATIS</a>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>POWERPOINT + INTELIGENCIA ARTIFICIAL</p>
          <h1>PowerPoint desde Cero:<br /><em>presentaciones increíbles con IA</em></h1>
          <p className={styles.lead}>
            Organiza tus ideas, crea presentaciones que conecten y deja de improvisar. Aprende a usar la IA para darles forma sin perder tu voz propia.
          </p>
          <div className={styles.actions}>
            <a className={styles.primaryCta} href="#formulario">REGISTRARME GRATIS <span>→</span></a>
            <a className={styles.secondaryCta} href="#aprenderas">Ver lo que aprenderás</a>
          </div>
          <p className={styles.microcopy}>Sin costo · Clase en línea · Nivel inicial</p>
        </div>
        <div className={styles.visual}>
          <div className={styles.orangeHalo} />
          <div className={styles.deck} aria-hidden="true">
            <div className={styles.deckTop}><b>P</b><span>Mi presentación</span><i>✦</i></div>
            <div className={styles.deckBody}>
              <div className={styles.deckSidebar}><i /><i /><i /><i /></div>
              <div className={styles.deckSlide}><small>IDEAS QUE CONECTAN</small><strong>Presenta<br />con impacto.</strong><span /></div>
            </div>
          </div>
          <Image className={styles.instructor} src="/landings/tareas-con-ia/instructora.webp" alt="Miranda Medina, instructora de EBIA" width={1024} height={1535} priority sizes="(max-width: 760px) 90vw, 45vw" />
          <div className={styles.badge}>✦ Desde cero</div>
          <div className={`${styles.badge} ${styles.badgeBottom}`}>Con ayuda de IA</div>
        </div>
      </section>

      <section className={styles.facts} aria-label="Información de la clase">
        <article><span>▣</span><div><small>FECHA</small><strong>MARTES 29 DE DICIEMBRE</strong></div></article>
        <article><span>◷</span><div><small>HORA</small><strong>1:00 P. M.</strong></div></article>
        <article><span>⌖</span><div><small>ZONA</small><strong>HORA CDMX</strong></div></article>
        <article><span>▱</span><div><small>MODALIDAD</small><strong>EN LÍNEA · GRATUITA</strong></div></article>
      </section>

      <section className={styles.learning} id="aprenderas">
        <p className={styles.sectionEyebrow}>LO QUE APRENDERÁS</p>
        <h2>Una forma simple de crear<br /><span>presentaciones que destacan.</span></h2>
        <div className={styles.learningGrid}>
          {learnings.map((item) => <article key={item.number}><b>{item.number}</b><h3>{item.title}</h3><p>{item.copy}</p></article>)}
        </div>
        <a className={styles.inlineCta} href="#formulario">REGISTRARME GRATIS <span>→</span></a>
      </section>

      <section className={styles.beforeAfter}>
        <div><p className={styles.sectionEyebrow}>DE LA IDEA A LA PRESENTACIÓN</p><h2>No necesitas empezar<br />con una diapositiva en blanco.</h2><p>Aprende a usar la IA como apoyo para estructurar tus ideas y después darles tu toque personal en PowerPoint.</p></div>
        <div><div className={styles.flow}><article><small>ANTES</small><strong>Muchas ideas<br />sin orden</strong></article><b>→</b><article className={styles.flowAccent}><small>DESPUÉS</small><strong>Una presentación<br />clara y atractiva</strong></article></div><a className={styles.transformationCta} href="#formulario">REGISTRARME GRATIS <span>→</span></a></div>
      </section>

      <section className={styles.register} id="registro">
        <div><Brand inverse /><p className={styles.sectionEyebrow}>CLASE GRATUITA EN LÍNEA</p><h2>Tu próxima presentación puede empezar hoy.</h2><p>Regístrate para apartar tu lugar y recibir los detalles de acceso.</p><div className={styles.registerDate}>MARTES 29 DE DICIEMBRE · 1:00 P. M. · CDMX</div></div>
        <div id="formulario">
          <PowerPointRegistrationForm />
        </div>
      </section>

      <footer className={styles.footer}><Brand /><p>Hacemos que las habilidades digitales sean claras, útiles y accesibles para todos.</p><small>© 2026 EBIA. Todos los derechos reservados.</small></footer>
    </main>
  );
}

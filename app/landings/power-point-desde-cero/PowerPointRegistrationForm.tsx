"use client";

import Script from "next/script";
import { useEffect } from "react";
import { persistAttributionCookie } from "@/lib/attribution";
import { trackMetaEventWhenReady } from "@/lib/integrations/meta-pixel";

const CAMPAIGN = "power-point-desde-cero";
const FORM_ID = "435";

function registrationScope() {
  const id = typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${CAMPAIGN}:${id}`;
}

export function PowerPointRegistrationForm() {
  useEffect(() => {
    const previousCallback = window._form_callback;

    const onActiveCampaignSuccess = (id: string) => {
      previousCallback?.(id);
      if (id !== FORM_ID) return;

      // ActiveCampaign ya confirmó que el contacto se registró: éste es el
      // único momento en que se envía la conversión optimizada a Lead.
      persistAttributionCookie();
      trackMetaEventWhenReady(
        "Lead",
        registrationScope(),
        {
          content_name:
            "PowerPoint desde Cero: ¡Aprende a crear presentaciones increíbles con IA!",
          content_category: "Cliente potencial",
          status: "confirmed",
          value: 0,
          currency: "MXN",
        },
        "session",
        40,
      );
      // Dejamos un instante para que el píxel despache el Lead antes de
      // llevar a la persona al último paso del registro.
      window.setTimeout(() => {
        window.location.assign("/landings/power-point-desde-cero/gracias");
      }, 350);
    };

    window._form_callback = onActiveCampaignSuccess;
    return () => {
      if (window._form_callback === onActiveCampaignSuccess)
        window._form_callback = previousCallback;
    };
  }, []);

  return <>
    <div className={`_form_${FORM_ID}`} />
    <Script
      id={`active-campaign-form-${FORM_ID}`}
      src={`https://cefincapacitacion.activehosted.com/f/embed.php?id=${FORM_ID}`}
      charSet="utf-8"
      strategy="afterInteractive"
    />
  </>;
}

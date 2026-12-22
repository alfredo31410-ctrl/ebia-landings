"use client";

import Script from "next/script";
import { useEffect } from "react";

const FORM_ID = "435";

export function PowerPointRegistrationForm() {
  useEffect(() => {
    const previousCallback = window._form_callback;

    const onActiveCampaignSuccess = (id: string) => {
      previousCallback?.(id);
      if (id !== FORM_ID) return;

      // ActiveCampaign confirmó el envío. La página de gracias es el punto
      // único que registra Lead, para que el evento sea visible y deduplicado.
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

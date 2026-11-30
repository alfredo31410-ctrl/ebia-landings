import assert from "node:assert/strict";
import test from "node:test";
import { getEventStatus, getCampaign } from "./landings.ts";

const setNodeEnv = (value: string | undefined) => { (process.env as Record<string, string | undefined>).NODE_ENV = value; };

test("el estado del evento permanece abierto antes de la clase", () => {
  const campaign = getCampaign("ia-desde-cero");
  assert.equal(getEventStatus(campaign, new Date("2026-12-01T10:00:00-06:00")), "registration_open");
  assert.equal(getEventStatus(campaign, new Date("2026-12-08T14:00:00-06:00")), "live");
});

test("firma, expiración y sanitización de nonce/token", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const { createRegistrationNonce, createRegistrationToken, verifyRegistrationNonce, verifyRegistrationToken, sanitizeAttribution } = await import("./registration.ts");
  const nonce = createRegistrationNonce("ia-desde-cero");
  assert.equal(verifyRegistrationNonce(nonce.value, "ia-desde-cero")?.nonce, nonce.data.nonce);
  assert.equal(verifyRegistrationNonce(`${nonce.value}x`, "ia-desde-cero"), null);
  assert.equal(verifyRegistrationNonce(nonce.value, "otra-landing"), null);
  const originalNow = Date.now;
  Date.now = () => originalNow() + 6 * 60 * 1000;
  assert.equal(verifyRegistrationNonce(nonce.value, "ia-desde-cero"), null);
  Date.now = originalNow;
  const token = createRegistrationToken("ia-desde-cero", {});
  Date.now = () => originalNow() + 25 * 60 * 60 * 1000;
  assert.equal(verifyRegistrationToken(token.value), null);
  Date.now = originalNow;
  assert.deepEqual(sanitizeAttribution({ utm_source: "meta", password: "no", utm_campaign: "x", utm_content: "a".repeat(201) }), { utm_source: "meta", utm_campaign: "x" });
  process.env.REGISTRATION_TOKEN_SECRET = "s".repeat(5);
  assert.throws(() => createRegistrationNonce("ia-desde-cero"));
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
});

test("el host de WhatsApp debe ser HTTPS y oficial", async () => {
  process.env.WHATSAPP_GROUP_URL_IA_DESDE_CERO = "https://chat.whatsapp.com/invite-code";
  const { getWhatsAppGroupUrl } = await import("./whatsapp.ts");
  assert.equal(await getWhatsAppGroupUrl("ia-desde-cero"), "https://chat.whatsapp.com/BwboCIpqc41K0gc3bmwBHR");
  process.env.WHATSAPP_GROUP_URL_IA_DESDE_CERO = "https://example.com/open-redirect";
  assert.equal(await getWhatsAppGroupUrl("ia-desde-cero"), "https://chat.whatsapp.com/BwboCIpqc41K0gc3bmwBHR");
  process.env.WHATSAPP_GROUP_URL_IA_DESDE_CERO = "http://chat.whatsapp.com/invite-code";
  assert.equal(await getWhatsAppGroupUrl("ia-desde-cero"), "https://chat.whatsapp.com/BwboCIpqc41K0gc3bmwBHR");
  process.env.WHATSAPP_GROUP_URL_IA_DESDE_CERO = "https://chat.whatsapp.com/invite-code?x=1";
  assert.equal(await getWhatsAppGroupUrl("ia-desde-cero"), "https://chat.whatsapp.com/BwboCIpqc41K0gc3bmwBHR");
  process.env.WHATSAPP_GROUP_URL_IA_DESDE_CERO = "https://chat.whatsapp.com/invite-code#fragment";
  assert.equal(await getWhatsAppGroupUrl("ia-desde-cero"), "https://chat.whatsapp.com/BwboCIpqc41K0gc3bmwBHR");
  delete process.env.WHATSAPP_GROUP_URL_IA_MAESTROS;
  for (const slug of [
    "ia-maestros",
    "tareas-con-ia",
    "correos-profesionales-con-ia",
  ] as const) {
    assert.equal(
      new URL((await getWhatsAppGroupUrl(slug))!).hostname,
      "chat.whatsapp.com",
    );
  }
  process.env.WHATSAPP_GROUP_URL_IA_MAESTROS =
    "https://chat.whatsapp.com/override-code";
  assert.notEqual(
    await getWhatsAppGroupUrl("ia-maestros"),
    process.env.WHATSAPP_GROUP_URL_IA_MAESTROS,
  );
  delete process.env.WHATSAPP_GROUP_URL_IA_MAESTROS;
});

test("el origen público no depende de request.url en producción", async () => {
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { getPublicOrigin } = await import("./public-origin.ts");
  assert.equal(getPublicOrigin(new Request("https://ebia-landings.vercel.app/internal")), "https://ebiacapacitacion.com");
  setNodeEnv("development");
  assert.equal(getPublicOrigin(new Request("http://localhost:3000/internal", { headers: { host: "localhost:3000", "x-forwarded-proto": "http" } })), "http://localhost:3000");
  assert.throws(() => getPublicOrigin(new Request("https://evil.example/internal", { headers: { host: "evil.example", "x-forwarded-proto": "https" } })), /public_origin_unavailable/);
  setNodeEnv(originalNodeEnv);
});

test("registro-confirmado crea cookie y redirige a gracias con nonce valido", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { createRegistrationNonce } = await import("./registration.ts");
  const { handleConfirmedRegistration } = await import("./confirmed-registration-handlers.ts");
  const nonce = createRegistrationNonce("ia-desde-cero");
  const response = await handleConfirmedRegistration(
    new Request("https://example.test/landings/ia-desde-cero/registro-confirmado?utm_source=test", { headers: { cookie: `ebia_registration_nonce=${nonce.value}` } }),
    new Date("2026-08-01T10:00:00-06:00"),
  );
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "https://ebiacapacitacion.com/landings/ia-desde-cero/gracias");
  assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.match(response.headers.get("set-cookie") || "", /ebia_registration=/);
  assert.match(response.headers.get("set-cookie") || "", /Max-Age=86400/);
  assert.match(response.headers.get("set-cookie") || "", /ebia_registration_nonce=/);
  assert.match(response.headers.get("set-cookie") || "", /Max-Age=0/);
  assert.doesNotMatch(response.text ? await response.text() : "", /CompleteRegistration/);
  setNodeEnv(originalNodeEnv);
});

test("registro-confirmado recupera nonce ausente, expirado, manipulado o de otra landing", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { createRegistrationNonce } = await import("./registration.ts");
  const { GET } = await import("../app/landings/ia-desde-cero/registro-confirmado/route.ts");
  const valid = createRegistrationNonce("ia-desde-cero");
  const otherLanding = createRegistrationNonce("otra-landing");
  const originalNow = Date.now;
  const expired = createRegistrationNonce("ia-desde-cero");
  Date.now = () => originalNow() + 6 * 60 * 1000;
  const cases = [
    undefined,
    `${valid.value}x`,
    otherLanding.value,
    expired.value,
  ];
  for (const value of cases) {
    const cookie = value ? { headers: { cookie: `ebia_registration_nonce=${value}` } } : undefined;
    const response = await GET(new Request("https://example.test/landings/ia-desde-cero/registro-confirmado", cookie));
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("location"), "https://ebiacapacitacion.com/landings/ia-desde-cero?registro=confirmacion_invalida");
    assert.doesNotMatch(response.headers.get("set-cookie") || "", /ebia_registration=/);
  }
  Date.now = originalNow;
  setNodeEnv(originalNodeEnv);
});

test("los endpoints del navegador conservan el mismo origen visible", async () => {
  const originalWindow = globalThis.window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { origin: "https://ebiacapacitacion.com" } } });
  const { getSameOriginUrl, IA_NONCE_PATH, IA_WHATSAPP_REDIRECT_PATH } = await import("./same-origin-url.ts");
  assert.equal(getSameOriginUrl(IA_NONCE_PATH), "https://ebiacapacitacion.com/landings/ia-desde-cero/api/registrations/nonce");
  assert.equal(getSameOriginUrl(IA_WHATSAPP_REDIRECT_PATH), "https://ebiacapacitacion.com/landings/ia-desde-cero/api/whatsapp/redirect");
  assert.throws(() => getSameOriginUrl("https://ebia-landings.vercel.app/landings/ia-desde-cero/api/registrations/nonce"), /cross_origin_endpoint/);
  assert.doesNotMatch(getSameOriginUrl(IA_NONCE_PATH), /ebia-landings\.vercel\.app|baseURI|VERCEL_URL/);
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (input, init) => {
      assert.equal(input, "https://ebiacapacitacion.com/landings/ia-desde-cero/api/registrations/nonce");
      assert.equal(init?.credentials, "same-origin");
      return new Response(JSON.stringify({ ok: true, nonce: "test-nonce", expiresAt: "2026-08-01T00:00:00.000Z" }), { status: 200, headers: { "content-type": "application/json" } });
    };
    const { requestRegistrationNonce } = await import("./registration-client.ts");
    await requestRegistrationNonce("ia-desde-cero");
  } finally {
    globalThis.fetch = originalFetch;
  }
  if (originalWindow === undefined) delete (globalThis as { window?: unknown }).window;
  else Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
});

test("la ruta prefijada de nonce conserva la validación y crea cookie segura", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const { POST } = await import("../app/landings/ia-desde-cero/api/registrations/nonce/route.ts");
  const response = await POST(new Request("https://ebiacapacitacion.com/landings/ia-desde-cero/api/registrations/nonce", { method: "POST", headers: { origin: "https://ebiacapacitacion.com", "content-type": "application/json" }, body: JSON.stringify({ landing: "ia-desde-cero" }) }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.match(response.headers.get("set-cookie") || "", /ebia_registration_nonce=/);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("access-control-allow-origin"), "https://ebiacapacitacion.com");
  assert.doesNotMatch(response.headers.get("access-control-allow-origin") || "", /,/);
  assert.equal(response.headers.get("vary"), "Origin");
});

test("IA para Maestros prepara nonce y confirma el regreso del formulario 327", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { POST } = await import("../app/landings/ia-maestros/api/registrations/nonce/route.ts");
  const nonceResponse = await POST(new Request("https://ebiacapacitacion.com/landings/ia-maestros/api/registrations/nonce", { method: "POST", headers: { origin: "https://ebiacapacitacion.com", "content-type": "application/json" }, body: JSON.stringify({ landing: "ia-maestros" }) }));
  assert.equal(nonceResponse.status, 200);
  const setCookie = nonceResponse.headers.get("set-cookie") || "";
  const nonceValue = setCookie.match(/ebia_registration_nonce=([^;]+)/)?.[1];
  assert.ok(nonceValue);

  const { handleTeacherConfirmedRegistration } = await import("./confirmed-registration-handlers.ts");
  const attribution = encodeURIComponent(JSON.stringify({ utm_source: "meta", utm_campaign: "docentes" }));
  const response = await handleTeacherConfirmedRegistration(
    new Request("https://example.test/landings/ia-maestros/registro-confirmado", { headers: { cookie: `ebia_registration_nonce=${nonceValue}; ebia_attribution_ia_maestros=${attribution}` } }),
    new Date("2026-08-24T10:00:00-06:00"),
  );
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "https://ebiacapacitacion.com/landings/ia-maestros/gracias");
  assert.match(response.headers.get("set-cookie") || "", /ebia_registration=/);
  assert.match(response.headers.get("set-cookie") || "", /ebia_attribution_ia_maestros=/);
  setNodeEnv(originalNodeEnv);
});

test("gracias de IA para Maestros permite recargar sin duplicar CompleteRegistration", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { createRegistrationToken } = await import("./registration.ts");
  const { POST } = await import(
    "../app/landings/ia-maestros/api/registrations/consume/route.ts"
  );
  const registration = createRegistrationToken("ia-maestros", {
    utm_source: "meta",
  });
  const endpoint =
    "https://ebiacapacitacion.com/landings/ia-maestros/api/registrations/consume";

  const firstResponse = await POST(
    new Request(endpoint, {
      method: "POST",
      headers: {
        origin: "https://ebiacapacitacion.com",
        cookie: `ebia_registration=${registration.value}`,
      },
    }),
  );
  assert.equal(firstResponse.status, 200);
  const firstBody = (await firstResponse.json()) as {
    registrationId: string;
    shouldTrackCompleteRegistration: boolean;
  };
  assert.equal(firstBody.registrationId, registration.data.registrationId);
  assert.equal(firstBody.shouldTrackCompleteRegistration, true);
  const firstCookies = firstResponse.headers.get("set-cookie") || "";
  const thankYouAccess = firstCookies.match(
    /ebia_thank_you_access=([^;,\s]+)/,
  )?.[1];
  assert.ok(thankYouAccess);
  assert.match(firstCookies, /ebia_whatsapp_access=/);
  assert.match(firstCookies, /Max-Age=2592000/);

  const reloadResponse = await POST(
    new Request(endpoint, {
      method: "POST",
      headers: {
        origin: "https://ebiacapacitacion.com",
        cookie: `ebia_thank_you_access=${thankYouAccess}`,
      },
    }),
  );
  assert.equal(reloadResponse.status, 200);
  const reloadBody = (await reloadResponse.json()) as {
    registrationId: string;
    shouldTrackCompleteRegistration: boolean;
  };
  assert.equal(reloadBody.registrationId, registration.data.registrationId);
  assert.equal(reloadBody.shouldTrackCompleteRegistration, false);
  assert.match(
    reloadResponse.headers.get("set-cookie") || "",
    /ebia_whatsapp_access=/,
  );

  const unconfirmedResponse = await POST(
    new Request(endpoint, {
      method: "POST",
      headers: { origin: "https://ebiacapacitacion.com" },
    }),
  );
  assert.equal(unconfirmedResponse.status, 403);
  setNodeEnv(originalNodeEnv);
});

test("Tareas con IA confirma el formulario 365 y abre WhatsApp sin secretos de servidor", async () => {
  const originalSecret = process.env.REGISTRATION_TOKEN_SECRET;
  delete process.env.REGISTRATION_TOKEN_SECRET;
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { POST: prepareRegistration } = await import(
    "../app/landings/tareas-con-ia/api/registrations/nonce/route.ts"
  );
  const preparation = await prepareRegistration(
    new Request(
      "https://ebiacapacitacion.com/landings/tareas-con-ia/api/registrations/nonce",
      {
        method: "POST",
        headers: {
          origin: "https://ebiacapacitacion.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({ landing: "tareas-con-ia" }),
      },
    ),
  );
  assert.equal(preparation.status, 200);
  const nonceCookie = preparation.headers
    .get("set-cookie")
    ?.match(/ebia_tareas_con_ia_nonce=([^;]+)/)?.[1];
  assert.ok(nonceCookie);

  const { GET: confirmRegistration } = await import(
    "../app/landings/tareas-con-ia/registro-confirmado/route.ts"
  );
  const confirmation = await confirmRegistration(
    new Request(
      "https://ebiacapacitacion.com/landings/tareas-con-ia/registro-confirmado",
      { headers: { cookie: `ebia_tareas_con_ia_nonce=${nonceCookie}` } },
    ),
  );
  assert.equal(confirmation.status, 303);
  assert.equal(
    confirmation.headers.get("location"),
    "https://ebiacapacitacion.com/landings/tareas-con-ia/gracias",
  );
  const registrationCookie = confirmation.headers
    .get("set-cookie")
    ?.match(/ebia_tareas_con_ia_registration=([^;]+)/)?.[1];
  const { isTareasRegistrationId } = await import("./tareas-registration.ts");
  assert.equal(isTareasRegistrationId(registrationCookie), true);

  const { POST: consumeRegistration } = await import(
    "../app/landings/tareas-con-ia/api/registrations/consume/route.ts"
  );
  const consumed = await consumeRegistration(
    new Request(
      "https://ebiacapacitacion.com/landings/tareas-con-ia/api/registrations/consume",
      {
        method: "POST",
        headers: {
          origin: "https://ebiacapacitacion.com",
          cookie: `ebia_tareas_con_ia_registration=${registrationCookie}`,
        },
      },
    ),
  );
  assert.equal(consumed.status, 200);
  const consumedBody = (await consumed.json()) as {
    registrationId: string;
    shouldTrackCompleteRegistration: boolean;
  };
  assert.equal(consumedBody.registrationId, registrationCookie);
  assert.equal(consumedBody.shouldTrackCompleteRegistration, true);
  const consumedCookies = consumed.headers.get("set-cookie") || "";
  const thankYouCookie = consumedCookies.match(
    /ebia_tareas_con_ia_thank_you=([^;,\s]+)/,
  )?.[1];
  const whatsappCookie = consumedCookies.match(
    /ebia_tareas_con_ia_whatsapp=([^;,\s]+)/,
  )?.[1];
  assert.ok(thankYouCookie);
  assert.ok(whatsappCookie);

  const { GET: openWhatsApp } = await import(
    "../app/landings/tareas-con-ia/api/whatsapp/redirect/route.ts"
  );
  const blocked = await openWhatsApp(
    new Request(
      "https://ebiacapacitacion.com/landings/tareas-con-ia/api/whatsapp/redirect",
    ),
  );
  assert.equal(blocked.status, 303);

  const response = await openWhatsApp(
    new Request(
      "https://ebiacapacitacion.com/landings/tareas-con-ia/api/whatsapp/redirect",
      {
        headers: {
          cookie: `ebia_tareas_con_ia_whatsapp=${whatsappCookie}`,
        },
      },
    ),
  );
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get("location")!).hostname, "chat.whatsapp.com");
  assert.equal(response.headers.get("set-cookie"), null);

  const reload = await consumeRegistration(
    new Request(
      "https://ebiacapacitacion.com/landings/tareas-con-ia/api/registrations/consume",
      {
        method: "POST",
        headers: {
          origin: "https://ebiacapacitacion.com",
          cookie: `ebia_tareas_con_ia_thank_you=${thankYouCookie}`,
        },
      },
    ),
  );
  const reloadBody = (await reload.json()) as {
    registrationId: string;
    shouldTrackCompleteRegistration: boolean;
  };
  assert.equal(reloadBody.registrationId, registrationCookie);
  assert.equal(reloadBody.shouldTrackCompleteRegistration, false);
  if (originalSecret === undefined) delete process.env.REGISTRATION_TOKEN_SECRET;
  else process.env.REGISTRATION_TOKEN_SECRET = originalSecret;
  setNodeEnv(originalNodeEnv);
});

test("Tareas con IA crea un identificador nuevo por cada envío confirmado", async () => {
  const originalNodeEnv = process.env.NODE_ENV;
  setNodeEnv("production");
  const { POST: prepareRegistration } = await import(
    "../app/landings/tareas-con-ia/api/registrations/nonce/route.ts"
  );
  const { GET: confirmRegistration } = await import(
    "../app/landings/tareas-con-ia/registro-confirmado/route.ts"
  );
  const ids: string[] = [];
  for (let index = 0; index < 2; index += 1) {
    const preparation = await prepareRegistration(
      new Request(
        "https://ebiacapacitacion.com/landings/tareas-con-ia/api/registrations/nonce",
        {
          method: "POST",
          headers: {
            origin: "https://ebiacapacitacion.com",
            "content-type": "application/json",
          },
          body: JSON.stringify({ landing: "tareas-con-ia" }),
        },
      ),
    );
    const nonce = preparation.headers
      .get("set-cookie")
      ?.match(/ebia_tareas_con_ia_nonce=([^;]+)/)?.[1];
    assert.ok(nonce);
    const confirmation = await confirmRegistration(
      new Request(
        "https://ebiacapacitacion.com/landings/tareas-con-ia/registro-confirmado",
        { headers: { cookie: `ebia_tareas_con_ia_nonce=${nonce}` } },
      ),
    );
    const id = confirmation.headers
      .get("set-cookie")
      ?.match(/ebia_tareas_con_ia_registration=([^;]+)/)?.[1];
    assert.ok(id);
    ids.push(id);
  }
  assert.notEqual(ids[0], ids[1]);
  setNodeEnv(originalNodeEnv);
});

test("el pixel puede desactivar la configuración automática antes de inicializarse", async () => {
  const { getMetaPixelBootstrap } = await import("./integrations/meta-pixel.ts");
  const bootstrap = getMetaPixelBootstrap("123", true);
  assert.match(bootstrap, /fbq\('set','autoConfig',false,'123'\);fbq\('init','123'\)/);
});

test("el tracking de Correos distingue eventos estándar, personalizados y duplicados", async () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  } as unknown as Storage;
  const calls: unknown[][] = [];
  const originalWindow = globalThis.window;
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      fbq: (...args: unknown[]) => calls.push(args),
      localStorage: storage,
      sessionStorage: storage,
      dispatchEvent: () => true,
    },
  });
  try {
    const { trackMetaEvent } = await import("./integrations/meta-pixel.ts");
    const campaign = "correos-profesionales-con-ia";
    assert.equal(trackMetaEvent("ViewContent", campaign), true);
    assert.equal(trackMetaEvent("ViewContent", campaign), false);
    assert.equal(
      trackMetaEvent("RegistrationStart", campaign, {}, "session"),
      true,
    );
    assert.equal(
      trackMetaEvent("RegistrationStart", campaign, {}, "session"),
      false,
    );
    assert.equal(
      trackMetaEvent("CompleteRegistration", `${campaign}:registro-1`),
      true,
    );
    assert.equal(trackMetaEvent("JoinGroup", `${campaign}:registro-1`), true);
    assert.deepEqual(
      calls.map((call) => [call[0], call[1]]),
      [
        ["track", "ViewContent"],
        ["trackCustom", "RegistrationStart"],
        ["track", "CompleteRegistration"],
        ["trackCustom", "JoinGroup"],
      ],
    );
  } finally {
    if (originalWindow === undefined)
      delete (globalThis as { window?: unknown }).window;
    else
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: originalWindow,
      });
  }
});

test("el nonce acepta localhost y rechaza orígenes no incluidos en la allowlist", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const { POST } = await import("../app/landings/ia-desde-cero/api/registrations/nonce/route.ts");
  for (const origin of ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:3000", "http://127.0.0.1:3001", "http://127.0.0.1:3002"]) {
    const response = await POST(new Request(`${origin}/landings/ia-desde-cero/api/registrations/nonce`, { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify({ landing: "ia-desde-cero" }) }));
    assert.equal(response.status, 200, origin);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
    assert.doesNotMatch(response.headers.get("access-control-allow-origin") || "", /,/);
  }
  const rejected = await POST(new Request("https://ebiacapacitacion.com/landings/ia-desde-cero/api/registrations/nonce", { method: "POST", headers: { origin: "https://evil.example", "content-type": "application/json" }, body: JSON.stringify({ landing: "ia-desde-cero" }) }));
  assert.equal(rejected.status, 403);
  assert.equal(rejected.headers.get("access-control-allow-origin"), null);
  assert.equal(rejected.headers.get("vary"), "Origin");
});

test("Correos profesionales con IA expone la fecha y prepara su registro", async () => {
  const originalSecret = process.env.REGISTRATION_TOKEN_SECRET;
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  const { getCampaign, getEventStatus } = await import("./landings.ts");
  const campaign = getCampaign("correos-profesionales-con-ia");
  assert.equal(campaign.integrations.activeCampaignFormId, "379");
  assert.equal(
    campaign.thanks.actionLabel,
    "COMPLETAR MI ACCESO EN WHATSAPP",
  );
  assert.equal(campaign.event.startsAt, "2026-11-10T13:00:00-06:00");
  assert.equal(
    getEventStatus(campaign, new Date("2026-11-06T12:00:00-06:00")),
    "registration_open",
  );

  const { POST } = await import(
    "../app/landings/correos-profesionales-con-ia/api/registrations/nonce/route.ts"
  );
  const response = await POST(
    new Request(
      "https://ebiacapacitacion.com/landings/correos-profesionales-con-ia/api/registrations/nonce",
      {
        method: "POST",
        headers: {
          origin: "https://ebiacapacitacion.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({ landing: campaign.slug }),
      },
    ),
  );
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie") || "", /ebia_registration_nonce=/);
  if (originalSecret === undefined) delete process.env.REGISTRATION_TOKEN_SECRET;
  else process.env.REGISTRATION_TOKEN_SECRET = originalSecret;
});

test("la ruta prefijada de WhatsApp solo redirige con token válido y destino server-side", async () => {
  process.env.REGISTRATION_TOKEN_SECRET = "x".repeat(40);
  process.env.WHATSAPP_GROUP_URL_IA_DESDE_CERO = "https://chat.whatsapp.com/invite-code";
  const { createRegistrationToken } = await import("./registration.ts");
  const { GET } = await import("../app/landings/ia-desde-cero/api/whatsapp/redirect/route.ts");
  const invalid = await GET(new Request("https://example.test/landings/ia-desde-cero/api/whatsapp/redirect?url=https://example.com"));
  assert.equal(invalid.status, 403);
  const token = createRegistrationToken("ia-desde-cero", {});
  const response = await GET(new Request("https://example.test/landings/ia-desde-cero/api/whatsapp/redirect?url=https://example.com", { headers: { cookie: `ebia_registration=${token.value}` } }));
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "https://chat.whatsapp.com/BwboCIpqc41K0gc3bmwBHR");
  assert.equal(response.headers.get("cache-control"), "no-store");
});

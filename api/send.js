const WEB3FORMS_URL = "https://api.web3forms.com/submit";

function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function badRequest(res, message) {
  return res.status(400).json({ ok: false, error: message || "invalid request" });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    return res.status(503).json({ ok: false, error: "mail is not configured" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return badRequest(res);
    }
  }
  if (!body || typeof body !== "object") {
    return badRequest(res);
  }

  const type = trim(body.type);
  if (type !== "volunteer" && type !== "contact") {
    return badRequest(res);
  }

  let subject;
  let message;

  if (type === "volunteer") {
    const name = trim(body.name);
    const school = trim(body.school);
    const reach = trim(body.reach);
    const why = trim(body.why);
    if (!name || !school || !reach) {
      return badRequest(res);
    }
    subject = `BrightSightEdu volunteer: ${name}`;
    const lines = [`Name: ${name}`, `School: ${school}`, `Reach: ${reach}`];
    if (why) lines.push(`Why: ${why}`);
    message = lines.join("\n");
  } else {
    const name = trim(body.name);
    const text = trim(body.message);
    if (!name || !text) {
      return badRequest(res);
    }
    subject = `BrightSightEdu message: ${name}`;
    message = `Name: ${name}\nMessage: ${text}`;
  }

  try {
    const upstream = await fetch(WEB3FORMS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject,
        message,
        from_name: "BrightSightEdu website",
      }),
    });

    let result = {};
    try {
      result = await upstream.json();
    } catch {
      result = {};
    }

    if (!upstream.ok || result.success !== true) {
      return res.status(502).json({ ok: false });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
}

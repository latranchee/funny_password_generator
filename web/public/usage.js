// PostHog project 815745. The project token is public. Never load external
// scripts on the generator or pass it text, DOM nodes, URLs, or click data.
const events = new Set([
  "$pageview", "password_selected", "name_selected", "password_generated",
  "name_generated", "password_copied", "name_copied", "cli_install_copied", "github_clicked",
]);
const site = new URL("https://latranchee.github.io/funny_password_generator/");

// PostHog sessions use UUIDv7. Keep the visit in memory only, scoped to one page.
function newVisit() {
  const time = Date.now().toString(16).padStart(12, "0");
  return time.slice(0, 8) + "-" + time.slice(8) + "-7" + crypto.randomUUID().slice(15);
}

let visit = newVisit();
let lastEvent = Date.now();

export function capture(event) {
  if (!events.has(event)) return;
  const now = Date.now();
  if (now - lastEvent > 30 * 60 * 1000) visit = newVisit();
  lastEvent = now;

  fetch("https://us.i.posthog.com/i/v0/e/", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: "phc_oUPMPZSXVM897d4ASjdcz9UZt9txyaLWoKAX6yiFqeCc",
      event,
      distinct_id: visit,
      properties: {
        $session_id: visit,
        $process_person_profile: false,
        $geoip_disable: true,
        $ip: "0.0.0.0",
        $current_url: site.href,
        $host: site.host,
        $pathname: site.pathname,
      },
    }),
  }).catch(() => {});
}

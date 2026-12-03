export async function campaignRequest(path, { method = "GET", body } = {}) {
  const response = await fetch(`/api/${path}`, {
    method,
    cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw Object.assign(new Error(data?.error || "Kampagnenserver nicht erreichbar."), { status: response.status });
  }
  return data;
}

export function campaignEndpoint(campaign, collection, id) {
  const path = `campaigns/${encodeURIComponent(campaign)}`;
  if (!collection) return path;
  return id === undefined ? `${path}/${collection}` : `${path}/${collection}/${encodeURIComponent(id)}`;
}

export function catalogEndpoint(campaign, group, id) {
  const collection = campaignEndpoint(campaign, "catalog", group);
  return id === undefined ? collection : `${collection}/${encodeURIComponent(id)}`;
}

export async function campaignCatalogRecord(campaign, group, id) {
  return (await campaignRequest(catalogEndpoint(campaign, group, id))).record;
}

export function catalogEditorUrl(campaign, group, id) {
  return `../kampagne/catalog.html?${new URLSearchParams({ campaign, group, id })}`;
}

export function campaignError(error) {
  if (error.status === 401) return "Bitte zuerst bei der Kampagne anmelden.";
  if (error.status === 403) return "Dein Konto darf diese Aktion nicht ausführen.";
  if (error.status === 404) return "Dieser Kampagneneintrag ist für dein Konto nicht verfügbar.";
  if (error.status === 409) return "Jemand hat die Daten inzwischen geändert. Bitte neu laden.";
  if (error.status === 413) return "Die Kampagnendaten sind zu groß zum Speichern.";
  if (error.status === 400 || error.status === 422) return error.message;
  return "Kampagnendaten konnten nicht verarbeitet werden.";
}

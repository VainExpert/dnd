export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const isText = (value, limit) => typeof value === "string" && value.length <= limit;
export const isNumber = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
export const isInteger = (value, min, max) => Number.isInteger(value) && isNumber(value, min, max);

export function requireValue(condition, message, status = 400) {
  if (!condition) throw new RequestError(status, message);
}

export function requireDm(campaign) {
  requireValue(campaign.role === "dm", "Nur die Spielleitung kann diese Änderung vornehmen.", 403);
}

export function textValue(value, label, max) {
  requireValue(isText(value, max) && value.trim(), `${label} muss 1 bis ${max} Zeichen lang sein.`);
  return value.trim();
}

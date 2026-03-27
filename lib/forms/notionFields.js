export function mapPropertyToInputType(property) {
  const type = property?.type;
  switch (type) {
    case "email":
      return "email";
    case "url":
      return "url";
    case "phone_number":
      return "tel";
    case "number":
      return "number";
    default:
      return "text";
  }
}

export function isSupportedNotionType(type) {
  return ["title", "rich_text", "email", "url", "phone_number", "number"].includes(type);
}

export function formatLabel(name) {
  return String(name ?? "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export function extractSupportedFieldsFromProperties(properties) {
  const props = properties ?? {};
  return Object.entries(props)
    .filter(([_, prop]) => isSupportedNotionType(prop?.type))
    .map(([name, prop]) => ({
      name,
      inputType: mapPropertyToInputType(prop),
      notionType: prop?.type,
      required: ["title", "email"].includes(prop?.type),
      placeholder: formatLabel(name),
    }));
}


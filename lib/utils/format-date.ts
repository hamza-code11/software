
export function formatDate(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {}
): string {
  const defaultOptions: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };

  const hasDateStyle =
    "dateStyle" in options || "timeStyle" in options;

  const formatterOptions = hasDateStyle
    ? options
    : { ...defaultOptions, ...options };

  return new Intl.DateTimeFormat(
    "en-PK",
    formatterOptions
  ).format(new Date(date));
}

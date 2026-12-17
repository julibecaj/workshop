import { isHttps, slugify, type Listing, type Organizer } from "./model";

export type ListingErrors = Partial<Record<keyof Listing, string>>;

export function nextSlug(title: string, workshops: Listing[], id: string) {
  const base = slugify(title);
  if (!base) return "";
  let slug = base;
  let index = 2;
  while (workshops.some(item => item.id !== id && item.slug === slug)) slug = base + "-" + index++;
  return slug;
}

// These are local wall times in the listing's single IANA time zone.
// A date without a time does not imply a midnight start or deadline.
export function validateListing(item: Listing, workshops: Listing[], organizers: Organizer[], publish: boolean): ListingErrors {
  const errors: ListingErrors = {};
  const { startDate, startTime, endDate, endTime, deadline, deadlineTime, url } = item;
  if (!item.title.trim()) errors.title = "Enter a workshop title.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug)) {
    errors.slug = "Use lowercase letters, numbers and single hyphens.";
  } else if (workshops.some(other => other.id !== item.id && other.slug === item.slug)) {
    errors.slug = "That slug is already in use.";
  }

  if (!startDate && (publish || startTime || endDate || deadline)) errors.startDate = "Choose a start date.";
  if (endTime && !endDate) errors.endDate = "Choose an end date for this time.";
  if (deadlineTime && !deadline) errors.deadline = "Choose a deadline date for this time.";
  if (startDate && endDate && (endDate < startDate ||
    (endDate === startDate && startTime && endTime && endTime < startTime))) {
    errors.endDate = "The end cannot precede the start.";
  }
  if (startDate && deadline && (deadline > startDate ||
    (deadline === startDate && startTime && deadlineTime && deadlineTime > startTime))) {
    errors.deadline = "The deadline cannot follow the start.";
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: item.timezone });
  } catch {
    errors.timezone = "Enter an IANA time zone such as Europe/Tirane.";
  }

  if (url.trim() && !isHttps(url.trim())) errors.url = "Use a valid HTTPS address without credentials.";
  if (item.priceType === "Paid") {
    if ((publish || item.amount) && (!Number.isFinite(Number(item.amount)) || Number(item.amount) <= 0)) {
      errors.amount = "Enter a price greater than zero.";
    }
    if (!/^[A-Z]{3}$/.test(item.currency)) errors.currency = "Enter a three-letter currency code.";
  }

  if (publish) {
    if (!item.category) errors.category = "Choose a category.";
    if (!organizers.some(org => org.id === item.organizer && org.active)) errors.organizer = "Choose an active organizer.";
    if (!item.format) errors.format = "Choose a format.";
    if (item.format !== "Online" && !item.location.trim()) errors.location = "Enter a city.";
    if (!item.priceType) errors.priceType = "Choose a price type.";
    if (!item.description.trim()) errors.description = "Describe the workshop.";
    if (item.registration === "Open" && !url.trim()) errors.url = "Add a registration URL for open applications.";
  }
  return errors;
}

const MINIMUM_AGE_YEARS = 18;
const APP_TIME_ZONE = 'Asia/Kolkata';

function getAppDateParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

export function getMinimumAgeBirthDate(now = new Date()) {
  const { year, month, day } = getAppDateParts(now);
  const latestAllowed = new Date(Date.UTC(
    Number(year) - MINIMUM_AGE_YEARS,
    Number(month) - 1,
    Number(day),
  ));

  return latestAllowed.toISOString().slice(0, 10);
}

export function meetsMinimumAge(dateOfBirth, now = new Date()) {
  if (typeof dateOfBirth !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    return false;
  }

  const parsedDate = new Date(`${dateOfBirth}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== dateOfBirth) {
    return false;
  }

  return dateOfBirth <= getMinimumAgeBirthDate(now);
}

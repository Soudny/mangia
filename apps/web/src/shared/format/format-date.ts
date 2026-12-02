const date = new Intl.DateTimeFormat('hr-HR', { day: 'numeric', month: 'numeric', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('hr-HR', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const ISO_DATE_LENGTH = 10;

const toDate = (value: string | Date) => {
  if (typeof value !== 'string') return value;
  return new Date(value.length === ISO_DATE_LENGTH ? `${value}T12:00:00` : value);
};

export const formatDate = (value: string | Date): string => date.format(toDate(value));

export const formatDateTime = (value: string | Date): string => dateTime.format(toDate(value));

const pad = (value: number) => String(value).padStart(2, '0');

export function todayIso(): string {
  const today = new Date();
  return `${String(today.getFullYear())}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

import { TimeBreakdown, BirthdayInfo } from '../types';

/**
 * Calculates time elapsed since a given start date (e.g. meeting date or relationship date)
 */
export function calculateElapsedTime(startDateStr: string): TimeBreakdown {
  const startDate = new Date(startDateStr);
  const now = new Date();
  
  let diffMs = now.getTime() - startDate.getTime();
  if (diffMs < 0) {
    diffMs = 0;
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds
  };
}

/**
 * Backwards compatible alias
 */
export const calculateRelationshipTime = calculateElapsedTime;

/**
 * Calculates remaining time until next birthday based strictly on day and month
 */
export function calculateBirthdayCountdown(birthday: BirthdayInfo | string): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isBirthdayToday: boolean;
  nextBirthdayDateFormatted: string;
} {
  const now = new Date();
  
  let targetMonth = 0; // 0-indexed for Date constructor
  let targetDay = 1;

  if (typeof birthday === 'object') {
    targetDay = birthday.day;
    targetMonth = birthday.month - 1;
  } else if (typeof birthday === 'string') {
    if (birthday.includes('-') && birthday.length <= 5) {
      const parts = birthday.split('-');
      targetMonth = parseInt(parts[0], 10) - 1;
      targetDay = parseInt(parts[1], 10);
    } else {
      const parsed = new Date(birthday);
      targetMonth = parsed.getMonth();
      targetDay = parsed.getDate();
    }
  }

  const currentYear = now.getFullYear();
  let nextBirthday = new Date(currentYear, targetMonth, targetDay, 0, 0, 0);

  // Check if today is birthday
  const isBirthdayToday = 
    now.getMonth() === targetMonth && 
    now.getDate() === targetDay;

  // If the birthday date for this year is already in the past and today is not the birthday, set to next year
  if (now.getTime() > nextBirthday.getTime() && !isBirthdayToday) {
    nextBirthday = new Date(currentYear + 1, targetMonth, targetDay, 0, 0, 0);
  }

  const diffMs = nextBirthday.getTime() - now.getTime();
  const safeDiffMs = Math.max(0, diffMs);
  
  const totalSeconds = Math.floor(safeDiffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const monthsTr = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];
  const nextBirthdayDateFormatted = `${targetDay} ${monthsTr[targetMonth]}`;

  return {
    days,
    hours,
    minutes,
    seconds,
    isBirthdayToday,
    nextBirthdayDateFormatted
  };
}

/**
 * Format current date and time in Turkish with Europe/Istanbul timezone
 */
export function getLiveIstanbulDateTime(): {
  formattedDate: string;
  formattedTime: string;
  dayName: string;
} {
  const now = new Date();
  
  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Istanbul',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };
  
  const timeOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };

  const dayOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Istanbul',
    weekday: 'long'
  };

  try {
    const formattedDate = new Intl.DateTimeFormat('tr-TR', dateOptions).format(now);
    const formattedTime = new Intl.DateTimeFormat('tr-TR', timeOptions).format(now);
    const dayName = new Intl.DateTimeFormat('tr-TR', dayOptions).format(now);
    return { formattedDate, formattedTime, dayName };
  } catch {
    return {
      formattedDate: `${now.getDate()} Ağustos ${now.getFullYear()}`,
      formattedTime: now.toTimeString().split(' ')[0],
      dayName: 'Pazartesi'
    };
  }
}

/**
 * Format seconds to mm:ss
 */
export function formatAudioTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

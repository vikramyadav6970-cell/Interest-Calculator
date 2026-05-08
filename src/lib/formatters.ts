import { format } from "date-fns";

/**
 * Formats a number to Indian Rupees format with 2 decimal places.
 * Example: 100000 -> ₹1,00,000.00
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Returns the month name in both Hindi and English scripts.
 * Example: "जनवरी / January 2024"
 */
export function formatMonthHindi(date: Date): string {
  const hindiMonths = [
    'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];
  
  const monthIndex = date.getMonth();
  const year = date.getFullYear();
  const englishMonth = format(date, 'MMMM');
  
  return `${hindiMonths[monthIndex]} / ${englishMonth} ${year}`;
}

/**
 * Formats duration in months to bilingual Years and Months string.
 * Example: "2 साल 3 महीने / 2 Years 3 Months"
 */
export function formatDuration(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  
  const hindiParts = [];
  const englishParts = [];

  if (years > 0) {
    hindiParts.push(`${years} साल`);
    englishParts.push(`${years} Year${years > 1 ? 's' : ''}`);
  }
  
  if (months > 0 || totalMonths === 0) { // Show 0 months if duration is 0
    hindiParts.push(`${months} महीने`);
    englishParts.push(`${months} Month${months !== 1 ? 's' : ''}`);
  }

  const hindiStr = hindiParts.join(' ');
  const englishStr = englishParts.join(' ');

  return `${hindiStr} / ${englishStr}`;
}

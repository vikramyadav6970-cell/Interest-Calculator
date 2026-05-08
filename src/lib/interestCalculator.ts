import {
  getDaysInMonth,
  addYears,
  addDays,
  isAfter
} from 'date-fns';
import { formatMonthHindi, formatDuration } from './formatters';

export interface MonthlyReport {
  month: string;
  monthNumber: number;
  openingBalance: number;
  interestEarned: number;
  closingBalance: number;
  isYearEnd: boolean;
}

export function calculateCompoundInterest(params: {
  principal: number;
  monthlyRate: number;
  startDate: Date;
  endDate: Date;
}): MonthlyReport[] {
  const { principal, monthlyRate, startDate, endDate } = params;

  if (isAfter(startDate, endDate)) {
    return [];
  }

  const reports: MonthlyReport[] = [];
  let currentPrincipalBase = principal;
  let currentBalance = principal;

  const anniversaries = new Set<string>();
  for (let i = 1; i <= 100; i++) {
    // We use ISO string to quickly check anniversaries, adjusting for local time
    anniversaries.add(addYears(startDate, i).toISOString().split('T')[0]);
  }

  let currentDate = startDate;
  let currentMonthIndex = currentDate.getMonth();
  
  let monthStr = formatMonthHindi(currentDate);
  
  let runningMonthNumber = 1;
  let currentMonthInterest = 0;
  let isCurrentMonthYearEnd = false;
  let monthOpeningBalance = currentBalance;

  while (!isAfter(currentDate, endDate)) {
    const isNewMonth = currentDate.getMonth() !== currentMonthIndex;

    if (isNewMonth) {
      reports.push({
        month: monthStr,
        monthNumber: runningMonthNumber,
        openingBalance: Number(monthOpeningBalance.toFixed(2)),
        interestEarned: Number(currentMonthInterest.toFixed(2)),
        closingBalance: Number(currentBalance.toFixed(2)),
        isYearEnd: isCurrentMonthYearEnd
      });

      currentMonthIndex = currentDate.getMonth();
      monthStr = formatMonthHindi(currentDate);
      
      runningMonthNumber++;
      monthOpeningBalance = currentBalance;
      currentMonthInterest = 0;
      isCurrentMonthYearEnd = false;
    }

    const dateKey = currentDate.toISOString().split('T')[0];
    if (currentDate > startDate && anniversaries.has(dateKey)) {
      currentPrincipalBase = currentBalance;
      isCurrentMonthYearEnd = true;
    }

    const daysInCurrMonth = getDaysInMonth(currentDate);
    const monthlyInterest = (currentPrincipalBase * monthlyRate) / 100;
    const dailyInterest = monthlyInterest / daysInCurrMonth;

    currentMonthInterest += dailyInterest;
    currentBalance += dailyInterest;

    currentDate = addDays(currentDate, 1);
  }

  reports.push({
    month: monthStr,
    monthNumber: runningMonthNumber,
    openingBalance: Number(monthOpeningBalance.toFixed(2)),
    interestEarned: Number(currentMonthInterest.toFixed(2)),
    closingBalance: Number(currentBalance.toFixed(2)),
    isYearEnd: isCurrentMonthYearEnd
  });

  return reports;
}

export function calculateSummary(reports: MonthlyReport[]) {
  if (!reports || reports.length === 0) {
    return {
      totalPrincipal: 0,
      totalInterestEarned: 0,
      finalAmount: 0,
      durationMonths: 0,
      durationYears: formatDuration(0)
    };
  }

  const totalPrincipal = reports[0].openingBalance;
  const finalAmount = reports[reports.length - 1].closingBalance;
  const totalInterestEarned = Number((finalAmount - totalPrincipal).toFixed(2));
  
  const durationMonths = reports.length;

  return {
    totalPrincipal,
    totalInterestEarned,
    finalAmount,
    durationMonths,
    durationYears: formatDuration(durationMonths)
  };
}

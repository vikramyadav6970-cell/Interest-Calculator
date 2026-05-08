import {
  format,
  getDaysInMonth,
  addYears,
  addDays,
  isAfter
} from 'date-fns';

/**
 * MonthlyReport interface
 * मासिक रिपोर्ट इंटरफ़ेस
 */
export interface MonthlyReport {
  month: string;              // e.g. "January 2024" / "जनवरी 2024"
  monthNumber: number;
  openingBalance: number;
  interestEarned: number;
  closingBalance: number;
  isYearEnd: boolean;         // true when year completes and interest compounds / जब साल पूरा होता है और ब्याज जुड़ता है
}

/**
 * Calculates compound interest with yearly compounding and monthly reports.
 * वार्षिक चक्रवृद्धि ब्याज (yearly compound interest) की गणना करता है और मासिक रिपोर्ट (monthly reports) देता है।
 *
 * @param params - Configuration object with principal, annualRate, startDate, endDate
 * @returns Array of monthly reports containing interest details
 */
export function calculateCompoundInterest(params: {
  principal: number;
  annualRate: number;
  startDate: Date;
  endDate: Date;
}): MonthlyReport[] {
  const { principal, annualRate, startDate, endDate } = params;

  if (isAfter(startDate, endDate)) {
    return [];
  }

  const hindiMonths = [
    'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];

  const reports: MonthlyReport[] = [];
  
  // Track compounding principal (updates yearly)
  // मूलधन जो हर साल के अंत में ब्याज के साथ जुड़ता है
  let currentPrincipalBase = principal;
  
  // Track continuous balance (includes uncompounded interest for closing balances)
  // कुल राशि (मूलधन + अब तक का ब्याज)
  let currentBalance = principal;

  // Pre-calculate anniversaries for up to 100 years
  // अगले 100 वर्षों के लिए वर्षगांठ (anniversary) तिथियां
  const anniversaries = new Set<string>();
  for (let i = 1; i <= 100; i++) {
    anniversaries.add(format(addYears(startDate, i), 'yyyy-MM-dd'));
  }

  let currentDate = startDate;
  let currentMonthIndex = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();
  
  let monthStr = `${format(currentDate, 'MMMM')} ${currentYear} / ${hindiMonths[currentMonthIndex]} ${currentYear}`;
  
  let runningMonthNumber = 1;
  let currentMonthInterest = 0;
  let isCurrentMonthYearEnd = false;
  let monthOpeningBalance = currentBalance;

  // We loop day by day to perfectly account for actual days in partial months
  // हम हर दिन की गणना करते हैं ताकि आंशिक महीनों (partial months) का सटीक हिसाब हो सके
  while (!isAfter(currentDate, endDate)) {
    const isNewMonth = currentDate.getMonth() !== currentMonthIndex;

    if (isNewMonth) {
      // Save previous month report
      // पिछले महीने की रिपोर्ट को सूची में डालें
      reports.push({
        month: monthStr,
        monthNumber: runningMonthNumber,
        openingBalance: Number(monthOpeningBalance.toFixed(2)),
        interestEarned: Number(currentMonthInterest.toFixed(2)),
        closingBalance: Number(currentBalance.toFixed(2)),
        isYearEnd: isCurrentMonthYearEnd
      });

      // Reset for new month
      // नए महीने के लिए रीसेट करें
      currentMonthIndex = currentDate.getMonth();
      currentYear = currentDate.getFullYear();
      monthStr = `${format(currentDate, 'MMMM')} ${currentYear} / ${hindiMonths[currentMonthIndex]} ${currentYear}`;
      
      runningMonthNumber++;
      monthOpeningBalance = currentBalance;
      currentMonthInterest = 0;
      isCurrentMonthYearEnd = false;
    }

    // Check if today is an anniversary (end of 12-month cycle)
    // जांचें कि क्या आज साल पूरा हो रहा है
    if (currentDate > startDate && anniversaries.has(format(currentDate, 'yyyy-MM-dd'))) {
      currentPrincipalBase = currentBalance;
      isCurrentMonthYearEnd = true;
    }

    // Calculate daily interest based on the active principal base
    // सक्रिय मूलधन के आधार पर दैनिक ब्याज की गणना करें
    const daysInCurrMonth = getDaysInMonth(currentDate);
    const monthlyInterest = (currentPrincipalBase * annualRate) / (100 * 12);
    const dailyInterest = monthlyInterest / daysInCurrMonth;

    currentMonthInterest += dailyInterest;
    currentBalance += dailyInterest;

    currentDate = addDays(currentDate, 1);
  }

  // Save the final month
  // अंतिम महीने की रिपोर्ट को सूची में डालें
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

/**
 * Calculates a summary of the total investment over the entire period.
 * पूरी अवधि के निवेश का सारांश निकालता है।
 *
 * @param reports - Array of MonthlyReport objects
 * @returns Summary object containing totals and duration
 */
export function calculateSummary(reports: MonthlyReport[]) {
  if (!reports || reports.length === 0) {
    return {
      totalPrincipal: 0,
      totalInterestEarned: 0,
      finalAmount: 0,
      durationMonths: 0,
      durationYears: "0 years"
    };
  }

  const totalPrincipal = reports[0].openingBalance;
  const finalAmount = reports[reports.length - 1].closingBalance;
  const totalInterestEarned = Number((finalAmount - totalPrincipal).toFixed(2));
  
  const durationMonths = reports.length;
  const years = Math.floor(durationMonths / 12);
  const months = durationMonths % 12;
  
  const durationYears = years > 0 
    ? `${years} year${years > 1 ? 's' : ''}${months > 0 ? ` ${months} month${months > 1 ? 's' : ''}` : ''}`
    : `${months} month${months !== 1 ? 's' : ''}`;

  return {
    totalPrincipal,
    totalInterestEarned,
    finalAmount,
    durationMonths,
    durationYears
  };
}

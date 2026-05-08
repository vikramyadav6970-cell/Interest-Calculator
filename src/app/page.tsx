"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { isValid, isAfter, parseISO } from "date-fns";
import { Calculator, Calendar, Percent, IndianRupee, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { calculateCompoundInterest, calculateSummary } from "@/lib/interestCalculator";
import { formatINR } from "@/lib/formatters";

// Lazy load the PDF component properly
const PDFDownload = dynamic(() => import("@/components/PDFDownload"), { 
  ssr: false, 
  loading: () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mt-8 flex flex-col items-center justify-center gap-3">
      <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
      <p className="text-gray-600 font-medium">Loading PDF option...</p>
    </div>
  )
});

interface CalcParams {
  principal: number;
  rate: number;
  startDate: Date;
  endDate: Date;
}

export default function Home() {
  const [principalStr, setPrincipalStr] = useState<string>("");
  const [rateStr, setRateStr] = useState<string>("");
  const [startDateStr, setStartDateStr] = useState<string>("");
  const [endDateStr, setEndDateStr] = useState<string>("");

  const [errors, setErrors] = useState<{
    principal?: string;
    rate?: string;
    date?: string;
  }>({});

  const [calcParams, setCalcParams] = useState<CalcParams | null>(null);
  const [showAllRows, setShowAllRows] = useState(false);

  // Wrap all calculation logic in useMemo so it does not re-run on every render
  const results = useMemo(() => {
    if (!calcParams) return { reports: [], summary: null };
    
    const generatedReports = calculateCompoundInterest({
      principal: calcParams.principal,
      monthlyRate: calcParams.rate,
      startDate: calcParams.startDate,
      endDate: calcParams.endDate,
    });
    
    return { 
      reports: generatedReports, 
      summary: calculateSummary(generatedReports) 
    };
  }, [calcParams]);

  const { reports, summary } = results;
  const visibleReports = showAllRows ? reports : reports.slice(0, 12);

  const handleCalculate = () => {
    const newErrors: typeof errors = {};
    
    const principal = parseFloat(principalStr.replace(/,/g, ''));
    if (isNaN(principal) || principal < 1) {
      newErrors.principal = "कृपया सही राशि दर्ज करें / Please enter a valid amount";
    }

    const rate = parseFloat(rateStr);
    if (isNaN(rate) || rate < 0.1 || rate > 100) {
      newErrors.rate = "कृपया सही दर दर्ज करें (0.1 - 100) / Please enter a valid rate (0.1 - 100)";
    }

    const startDate = startDateStr ? parseISO(startDateStr) : null;
    const endDate = endDateStr ? parseISO(endDateStr) : null;

    if (!startDate || !isValid(startDate)) {
      newErrors.date = "कृपया शुरुआत तारीख दर्ज करें / Please select a start date";
    } else if (!endDate || !isValid(endDate)) {
      newErrors.date = "कृपया समाप्ति तारीख दर्ज करें / Please select an end date";
    } else if (!isAfter(endDate, startDate)) {
      newErrors.date = "समाप्ति तारीख शुरुआत तारीख के बाद होनी चाहिए / End date must be after start date";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setShowAllRows(false); // reset table view
    
    if (principal && rate && startDate && endDate) {
      setCalcParams({ principal, rate, startDate, endDate });
      
      setTimeout(() => {
        document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans">
      {/* HEADER */}
      <header className="bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 text-white pt-12 pb-16 px-4 sm:px-6 shadow-md rounded-b-3xl">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="flex justify-center mb-2">
            <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
              <Calculator className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            💰 Byaj Calculator <span className="opacity-80 font-normal">/</span> ब्याज कैलकुलेटर
          </h1>
          <p className="text-green-100 text-sm sm:text-base font-medium opacity-90">
            चक्रवृद्धि ब्याज गणक | Compound Interest Calculator
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        {/* INPUT FORM */}
        <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8 border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Principal */}
            <div>
              <label htmlFor="principal-input" className="block text-sm font-semibold text-gray-700 mb-1.5">
                मूलधन / Principal Amount (₹)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="principal-input"
                  type="text"
                  inputMode="numeric"
                  aria-invalid={!!errors.principal}
                  aria-describedby={errors.principal ? "principal-error" : undefined}
                  className={`block w-full pl-10 pr-3 h-12 border ${errors.principal ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-green-500'} rounded-xl focus:outline-none focus:ring-2 transition-shadow bg-gray-50 focus:bg-white text-gray-900 text-base`}
                  placeholder="e.g. 10000"
                  value={principalStr}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.,]/g, '');
                    setPrincipalStr(val);
                    if (errors.principal) setErrors({...errors, principal: undefined});
                  }}
                />
              </div>
              {errors.principal && <p id="principal-error" role="alert" aria-live="polite" className="mt-1.5 text-xs text-red-600 font-medium animate-pulse">{errors.principal}</p>}
            </div>

            {/* Rate */}
            <div>
              <label htmlFor="rate-input" className="block text-sm font-semibold text-gray-700 mb-1.5">
                मासिक ब्याज दर / Monthly Interest Rate (%)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Percent className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="rate-input"
                  type="number"
                  step="0.1"
                  aria-invalid={!!errors.rate}
                  aria-describedby={errors.rate ? "rate-error" : "rate-hint"}
                  className={`block w-full pl-10 pr-3 h-12 border ${errors.rate ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-green-500'} rounded-xl focus:outline-none focus:ring-2 transition-shadow bg-gray-50 focus:bg-white text-gray-900 text-base`}
                  placeholder="e.g. 2"
                  value={rateStr}
                  onChange={(e) => {
                    setRateStr(e.target.value);
                    if (errors.rate) setErrors({...errors, rate: undefined});
                  }}
                />
              </div>
              {!errors.rate && <p id="rate-hint" className="mt-1.5 text-xs text-gray-600">प्रति माह / Per Month — e.g. 2% per month</p>}
              {errors.rate && <p id="rate-error" role="alert" aria-live="polite" className="mt-1.5 text-xs text-red-600 font-medium animate-pulse">{errors.rate}</p>}
            </div>

            {/* Start Date */}
            <div>
              <label htmlFor="start-date-input" className="block text-sm font-semibold text-gray-700 mb-1.5">
                शुरुआत तारीख / Start Date
              </label>
              <div className="relative">
                <input
                  id="start-date-input"
                  type="date"
                  aria-invalid={!!errors.date}
                  aria-describedby={errors.date ? "date-error" : undefined}
                  className={`block w-full px-3 h-12 border ${errors.date ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-green-500'} rounded-xl focus:outline-none focus:ring-2 transition-shadow bg-gray-50 focus:bg-white text-gray-900 text-base`}
                  value={startDateStr}
                  onChange={(e) => {
                    setStartDateStr(e.target.value);
                    if (errors.date) setErrors({...errors, date: undefined});
                  }}
                />
              </div>
            </div>

            {/* End Date */}
            <div>
              <label htmlFor="end-date-input" className="block text-sm font-semibold text-gray-700 mb-1.5">
                समाप्ति तारीख / End Date
              </label>
              <div className="relative">
                <input
                  id="end-date-input"
                  type="date"
                  aria-invalid={!!errors.date}
                  aria-describedby={errors.date ? "date-error" : undefined}
                  className={`block w-full px-3 h-12 border ${errors.date ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-green-500'} rounded-xl focus:outline-none focus:ring-2 transition-shadow bg-gray-50 focus:bg-white text-gray-900 text-base`}
                  value={endDateStr}
                  onChange={(e) => {
                    setEndDateStr(e.target.value);
                    if (errors.date) setErrors({...errors, date: undefined});
                  }}
                />
              </div>
            </div>
            
          </div>
          
          {/* Date Error */}
          {errors.date && <p id="date-error" role="alert" aria-live="polite" className="mt-2 text-xs text-red-600 font-medium animate-pulse text-center sm:text-left">{errors.date}</p>}

          <div className="mt-8">
            <button
              onClick={handleCalculate}
              aria-label="Calculate compound interest"
              className="w-full h-14 bg-green-700 hover:bg-green-800 text-white font-bold px-6 rounded-xl shadow-lg hover:shadow-xl transition-all transform active:scale-[0.98] flex justify-center items-center gap-2 text-lg"
            >
              <Calculator className="w-5 h-5" />
              Calculate / गणना करें
            </button>
          </div>
        </div>

        {/* RESULTS SECTION */}
        {summary && reports.length > 0 && calcParams && (
          <div id="results-section" className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center items-center text-center">
                <p className="text-xs sm:text-sm text-gray-600 font-medium mb-1">मूलधन / Principal</p>
                <p className="text-sm sm:text-xl font-bold text-gray-900">{formatINR(summary.totalPrincipal)}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-green-100 flex flex-col justify-center items-center text-center bg-green-50/30">
                <p className="text-xs sm:text-sm text-green-800 font-medium mb-1">कुल ब्याज / Total Interest</p>
                <p className="text-sm sm:text-xl font-bold text-green-700">+{formatINR(summary.totalInterestEarned)}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-200 flex flex-col justify-center items-center text-center bg-emerald-50">
                <p className="text-xs sm:text-sm text-emerald-800 font-bold mb-1">अंतिम राशि / Final Amount</p>
                <p className="text-base sm:text-2xl font-black text-emerald-700">{formatINR(summary.finalAmount)}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center items-center text-center">
                <p className="text-xs sm:text-sm text-gray-600 font-medium mb-1">अवधि / Duration</p>
                <p className="text-xs sm:text-sm font-bold text-gray-900">{summary.durationYears}</p>
              </div>
            </div>

            {/* MONTHLY REPORT TABLE */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-gray-600" />
                  Monthly Report / मासिक रिपोर्ट
                </h3>
              </div>
              
              <div className="overflow-x-auto w-full">
                <table role="table" className="w-full text-xs sm:text-sm text-left min-w-[600px]">
                  <caption className="sr-only">Monthly interest progression</caption>
                  <thead className="text-xs text-gray-600 uppercase bg-gray-50 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">महीना/Month</th>
                      <th scope="col" className="px-4 py-3 font-semibold text-right whitespace-nowrap">शुरुआती राशि/Opening</th>
                      <th scope="col" className="px-4 py-3 font-semibold text-right text-green-700 whitespace-nowrap">ब्याज/Interest</th>
                      <th scope="col" className="px-4 py-3 font-semibold text-right whitespace-nowrap">अंतिम राशि/Closing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {visibleReports.map((report, idx) => (
                      <tr 
                        key={idx} 
                        className={`hover:bg-gray-50 transition-colors ${report.isYearEnd ? 'bg-amber-50/60' : 'bg-white'}`}
                      >
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">
                          {report.month}
                          {report.isYearEnd && (
                            <div className="mt-1.5 flex items-center">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                📅 साल पूरा / Year Complete — Interest Added to Principal
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-700 font-medium whitespace-nowrap">
                          {formatINR(report.openingBalance)}
                        </td>
                        <td className="px-4 py-3 text-right text-green-700 font-semibold whitespace-nowrap">
                          +{formatINR(report.interestEarned)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 font-bold whitespace-nowrap">
                          {formatINR(report.closingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* VIRTUALIZATION / SHOW ALL BUTTON */}
              {reports.length > 12 && (
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-center">
                  <button
                    onClick={() => setShowAllRows(!showAllRows)}
                    className="text-sm font-semibold text-green-700 hover:text-green-800 flex items-center gap-1 bg-white px-4 py-2 rounded-full shadow-sm border border-green-200 transition-colors"
                  >
                    {showAllRows ? (
                      <>Show Less <ChevronUp className="w-4 h-4" /></>
                    ) : (
                      <>Show All ({reports.length} months) <ChevronDown className="w-4 h-4" /></>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* PDF DOWNLOAD COMPONENT */}
            <PDFDownload 
              summary={summary}
              reports={reports}
              rate={calcParams.rate}
              startDate={calcParams.startDate}
              endDate={calcParams.endDate}
            />

          </div>
        )}
      </main>
    </div>
  );
}

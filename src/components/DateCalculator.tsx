import React, { useState } from 'react';

const YEARS = Array.from({ length: 200 }, (_, i) => String(1900 + i));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));

function parseStrictUtcDate(y: string, m: string, d: string): Date | null {
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

export const DateCalculator: React.FC = () => {
  const [y1, setY1] = useState('2024');
  const [m1, setM1] = useState('1');
  const [d1, setD1] = useState('1');

  const [y2, setY2] = useState('2024');
  const [m2, setM2] = useState('12');
  const [d2, setD2] = useState('31');

  const [resultText, setResultText] = useState('');

  const calculate = () => {
    const date1 = parseStrictUtcDate(y1, m1, d1);
    const date2 = parseStrictUtcDate(y2, m2, d2);

    if (!date1 || !date2) {
      setResultText('Invalid Date Combination');
      return;
    }

    const delta = Math.round(Math.abs(date2.getTime() - date1.getTime()) / (1000 * 60 * 60 * 24));
    const years = Math.floor(delta / 365);
    const remainder = delta % 365;
    const months = Math.floor(remainder / 30);
    const days = remainder % 30;

    let breakdown = '';
    if (years > 0) breakdown += `${years} Years, `;
    if (months > 0) breakdown += `${months} Months, `;
    breakdown += `${days} Days`;

    setResultText(`${delta} Total Days\n\n${breakdown}`);
  };

  const selectClass =
    'bg-[#353535] text-white border border-[#454545] rounded px-3 py-1.5 text-[14px] focus:outline-none focus:border-[#4CC2FF] cursor-pointer';

  return (
    <div className="flex flex-col items-center h-full w-full px-8 pt-6">
      <h2 className="text-[20px] font-bold text-white mb-8">Difference between dates</h2>

      <div className="w-full max-w-sm space-y-6">
        <div>
          <label className="block text-[14px] text-[#A0A0A0] mb-2">From Date</label>
          <div className="flex items-center gap-2">
            <select
              aria-label="From Year"
              value={y1}
              onChange={(e) => setY1(e.target.value)}
              className={`${selectClass} w-28`}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <select
              aria-label="From Month"
              value={m1}
              onChange={(e) => setM1(e.target.value)}
              className={`${selectClass} w-20`}
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              aria-label="From Day"
              value={d1}
              onChange={(e) => setD1(e.target.value)}
              className={`${selectClass} w-20`}
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[14px] text-[#A0A0A0] mb-2">To Date</label>
          <div className="flex items-center gap-2">
            <select
              aria-label="To Year"
              value={y2}
              onChange={(e) => setY2(e.target.value)}
              className={`${selectClass} w-28`}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <select
              aria-label="To Month"
              value={m2}
              onChange={(e) => setM2(e.target.value)}
              className={`${selectClass} w-20`}
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              aria-label="To Day"
              value={d2}
              onChange={(e) => setD2(e.target.value)}
              className={`${selectClass} w-20`}
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={calculate}
            className="bg-[#0078D7] hover:bg-[#005A9E] active:bg-[#004A84] text-white text-[16px] px-5 py-2 rounded-[6px] transition-colors cursor-pointer"
          >
            Calculate Difference
          </button>
        </div>

        {resultText && (
          <div className="pt-4 text-center text-[24px] font-bold text-[#4CC2FF] whitespace-pre-line">
            {resultText}
          </div>
        )}
      </div>
    </div>
  );
};

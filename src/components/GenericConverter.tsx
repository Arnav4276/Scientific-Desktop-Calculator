import React, { useState, useMemo, useEffect } from 'react';
import { CONVERSION_RATES, ConverterCategory } from '../constants/calculatorData';

interface GenericConverterProps {
  category: ConverterCategory;
}

const CONVERTER_KEYPAD: string[][] = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['.', '0', '⌫'],
  ['C', 'CE'],
];

function convertValue(
  inputStr: string,
  category: ConverterCategory,
  u1: string,
  u2: string,
  units: Record<string, number>
): string {
  try {
    const val = parseFloat(inputStr);
    if (Number.isNaN(val)) return 'Error';

    let res = 0;
    if (category === 'Temperature') {
      let baseK = val;
      if (u1 === 'Celsius') baseK = val + 273.15;
      else if (u1 === 'Fahrenheit') baseK = ((val - 32) * 5) / 9 + 273.15;

      if (u2 === 'Celsius') res = baseK - 273.15;
      else if (u2 === 'Fahrenheit') res = ((baseK - 273.15) * 9) / 5 + 32;
      else res = baseK;
    } else {
      res = (val / units[u1]) * units[u2];
    }

    if (!Number.isFinite(res)) return 'Error';

    let fmt: string;
    if (res !== 0 && (Math.abs(res) < 1e-4 || Math.abs(res) > 1e6)) {
      fmt = Number(res.toPrecision(6)).toString();
    } else {
      fmt = res.toFixed(4).replace(/\.?0+$/, '');
    }
    if (fmt === '' || fmt === '-0') fmt = '0';
    return fmt;
  } catch {
    return 'Error';
  }
}

export const GenericConverter: React.FC<GenericConverterProps> = ({ category }) => {
  const units = CONVERSION_RATES[category];
  const unitNames = useMemo(() => Object.keys(units), [units]);

  const [inputVal, setInputVal] = useState('0');
  const [unit1, setUnit1] = useState(unitNames[0]);
  const [unit2, setUnit2] = useState(unitNames[1] ?? unitNames[0]);

  useEffect(() => {
    setInputVal('0');
    setUnit1(unitNames[0]);
    setUnit2(unitNames[1] ?? unitNames[0]);
  }, [category, unitNames]);

  const outputVal = useMemo(
    () => convertValue(inputVal, category, unit1, unit2, units),
    [inputVal, category, unit1, unit2, units]
  );

  const onKeypad = (char: string) => {
    if (/^[0-9]$/.test(char)) {
      setInputVal((prev) => (prev === '0' ? char : prev + char));
    } else if (char === '.') {
      setInputVal((prev) => (prev.includes('.') ? prev : prev + '.'));
    } else if (char === '⌫') {
      setInputVal((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else if (char === 'C' || char === 'CE') {
      setInputVal('0');
    }
  };

  const selectClass =
    'bg-[#353535] text-white border border-[#454545] rounded px-3 py-1.5 text-[16px] focus:outline-none focus:border-[#4CC2FF] cursor-pointer';

  return (
    <div className="flex flex-col h-full w-full select-none">
      {/* Converter Display */}
      <div className="px-5 py-5 space-y-5">
        <div>
          <select
            aria-label="From Unit"
            value={unit1}
            onChange={(e) => setUnit1(e.target.value)}
            className={selectClass}
          >
            {unitNames.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <div className="mt-1 text-[36px] font-bold text-white leading-tight truncate">
            {inputVal}
          </div>
        </div>

        <div>
          <select
            aria-label="To Unit"
            value={unit2}
            onChange={(e) => setUnit2(e.target.value)}
            className={selectClass}
          >
            {unitNames.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <div className="mt-1 text-[36px] font-bold text-[#A0A0A0] leading-tight truncate">
            {outputVal}
          </div>
        </div>
      </div>

      {/* Keypad */}
      <div className="flex-1 grid grid-cols-3 grid-rows-5 gap-1 p-1">
        {CONVERTER_KEYPAD.map((row, rIdx) =>
          row.map((text, cIdx) => (
            <button
              key={`${rIdx}-${cIdx}-${text}`}
              type="button"
              onClick={() => onKeypad(text)}
              className="rounded-[6px] bg-[#353535] hover:bg-[#404040] active:bg-[#4A4A4A] text-white text-[20px] flex items-center justify-center transition-colors cursor-pointer"
            >
              {text}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

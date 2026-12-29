import React, { useState } from 'react';

type BaseType = 'HEX' | 'DEC' | 'OCT' | 'BIN';

const PROGRAMMER_BUTTONS: string[][] = [
  ['LSH', 'RSH', 'OR', 'XOR', 'NOT', 'AND'],
  ['A', 'B', '7', '8', '9', 'C'],
  ['C', 'D', '4', '5', '6', '⌫'],
  ['E', 'F', '1', '2', '3', '+/-'],
  ['(', ')', '0', '00', '.', '='],
];

const HEX_DIGITS = new Set(['A', 'B', 'C', 'D', 'E', 'F']);
const BASE_RADIX: Record<BaseType, number> = {
  HEX: 16,
  DEC: 10,
  OCT: 8,
  BIN: 2,
};

function formatInBase(value: number, radix: number): string {
  if (!Number.isFinite(value)) return 'Error';
  const intVal = Math.trunc(value);
  if (intVal < 0) {
    return '-' + Math.abs(intVal).toString(radix).toUpperCase();
  }
  return intVal.toString(radix).toUpperCase();
}

export const ProgrammerCalculator: React.FC = () => {
  const [value, setValue] = useState<number>(0);
  const [activeBase, setActiveBase] = useState<BaseType>('DEC');
  const [pendingValue, setPendingValue] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<string>('');
  const [newInput, setNewInput] = useState<boolean>(true);

  const isDigitValidForBase = (ch: string, base: BaseType): boolean => {
    if (base === 'HEX') return /^[0-9A-F]$/.test(ch);
    if (base === 'DEC') return /^[0-9]$/.test(ch);
    if (base === 'OCT') return /^[0-7]$/.test(ch);
    if (base === 'BIN') return /^[01]$/.test(ch);
    return false;
  };

  const applyBinaryOp = (a: number, b: number, op: string): number => {
    switch (op) {
      case 'OR':
        return a | b;
      case 'XOR':
        return a ^ b;
      case 'AND':
        return a & b;
      case 'LSH':
        return a << b;
      case 'RSH':
        return a >> b;
      default:
        return b;
    }
  };

  const onButtonClick = (char: string, rowIdx: number, colIdx: number) => {
    // Row 1 col 5 ('C') is Clear; Row 2 col 0 ('C') is Hex digit C
    const isClearBtn = char === 'C' && rowIdx === 1 && colIdx === 5;
    const isHexCBtn = char === 'C' && rowIdx === 2 && colIdx === 0;

    if (isClearBtn) {
      setValue(0);
      setPendingValue(null);
      setPendingOp('');
      setNewInput(true);
      return;
    }

    if (isHexCBtn || HEX_DIGITS.has(char) || /^[0-9]$/.test(char) || char === '00') {
      if (char === '00') {
        if (newInput) {
          setValue(0);
          setNewInput(false);
        } else {
          const radix = BASE_RADIX[activeBase];
          const str = formatInBase(value, radix) + '00';
          const parsed = parseInt(str, radix);
          if (Number.isSafeInteger(parsed)) setValue(parsed);
        }
        return;
      }

      if (!isDigitValidForBase(char, activeBase)) return;

      const radix = BASE_RADIX[activeBase];
      if (newInput || value === 0) {
        setValue(parseInt(char, radix));
        setNewInput(false);
      } else {
        const currentStr = formatInBase(value, radix);
        const nextStr = currentStr === '0' ? char : currentStr + char;
        const parsed = parseInt(nextStr, radix);
        if (Number.isSafeInteger(parsed)) {
          setValue(parsed);
        }
      }
      return;
    }

    if (char === '⌫') {
      const radix = BASE_RADIX[activeBase];
      const str = formatInBase(value, radix);
      const sliced = str.slice(0, -1);
      if (sliced === '' || sliced === '-') {
        setValue(0);
        setNewInput(true);
      } else {
        setValue(parseInt(sliced, radix));
      }
      return;
    }

    if (char === '+/-') {
      setValue(-value);
      return;
    }

    if (char === 'NOT') {
      setValue(~value);
      setNewInput(true);
      return;
    }

    if (char === 'LSH' || char === 'RSH') {
      setValue(char === 'LSH' ? value << 1 : value >> 1);
      setNewInput(true);
      return;
    }

    if (char === 'OR' || char === 'XOR' || char === 'AND') {
      if (pendingOp && pendingValue !== null && !newInput) {
        const res = applyBinaryOp(pendingValue, value, pendingOp);
        setValue(res);
        setPendingValue(res);
      } else {
        setPendingValue(value);
      }
      setPendingOp(char);
      setNewInput(true);
      return;
    }

    if (char === '=') {
      if (pendingOp && pendingValue !== null) {
        const res = applyBinaryOp(pendingValue, value, pendingOp);
        setValue(res);
        setPendingValue(null);
        setPendingOp('');
        setNewInput(true);
      }
    }
  };

  const bases: BaseType[] = ['HEX', 'DEC', 'OCT', 'BIN'];

  return (
    <div className="flex flex-col h-full w-full select-none">
      {/* Main Display */}
      <div className="px-4 py-2">
        <div className="text-right text-[48px] font-bold text-white leading-tight truncate">
          {formatInBase(value, BASE_RADIX[activeBase])}
        </div>
      </div>

      {/* Bases Readout */}
      <div className="mx-4 mb-2 rounded bg-[#1E1E1E] border border-[#2D2D2D] py-1">
        {bases.map((base) => {
          const isActive = activeBase === base;
          const formatted = formatInBase(value, BASE_RADIX[base]);
          return (
            <button
              key={base}
              type="button"
              onClick={() => {
                setActiveBase(base);
                setNewInput(true);
              }}
              className={`w-full flex items-center px-2 py-1 text-left transition-colors cursor-pointer ${
                isActive ? 'bg-[#2D2D2D]' : 'hover:bg-[#252526]'
              }`}
            >
              <span
                className={`w-10 text-[12px] font-bold shrink-0 ${
                  isActive ? 'text-[#4CC2FF]' : 'text-[#4CC2FF]/80'
                }`}
              >
                {base}
              </span>
              <span className="text-[12px] text-white font-mono truncate pl-2">
                {formatted}
              </span>
            </button>
          );
        })}
      </div>

      {/* Keypad */}
      <div className="flex-1 grid grid-cols-6 grid-rows-5 gap-1 p-1">
        {PROGRAMMER_BUTTONS.map((row, rIdx) =>
          row.map((text, cIdx) => {
            const isClearBtn = text === 'C' && rIdx === 1 && cIdx === 5;
            const isHexCBtn = text === 'C' && rIdx === 2 && cIdx === 0;
            const isDigitOrHex =
              isHexCBtn || HEX_DIGITS.has(text) || /^[0-9]$/.test(text);

            let disabled = false;
            if (isDigitOrHex) {
              disabled = !isDigitValidForBase(text, activeBase);
            } else if (text === '.' || text === '(' || text === ')') {
              disabled = true;
            }

            const isBitwiseOp = ['LSH', 'RSH', 'OR', 'XOR', 'NOT', 'AND'].includes(text);
            const isEquals = text === '=';

            let btnClasses =
              'bg-[#353535] hover:bg-[#404040] active:bg-[#4A4A4A] text-white';
            if (isBitwiseOp || isClearBtn || text === '⌫') {
              btnClasses =
                'bg-[#2D2D2D] hover:bg-[#3A3A3A] active:bg-[#444444] text-white';
            }
            if (isEquals) {
              btnClasses =
                'bg-[#0078D7] hover:bg-[#005A9E] active:bg-[#004A84] text-white';
            }
            if (pendingOp === text && pendingOp !== '') {
              btnClasses = 'bg-[#0078D7]/40 border border-[#4CC2FF] text-[#4CC2FF]';
            }
            if (disabled) {
              btnClasses = 'bg-[#282828] text-[#606060] cursor-not-allowed';
            }

            return (
              <button
                key={`${rIdx}-${cIdx}-${text}`}
                type="button"
                disabled={disabled}
                onClick={() => onButtonClick(text, rIdx, cIdx)}
                title={isClearBtn ? 'Clear' : undefined}
                className={`rounded-[6px] text-[16px] sm:text-[18px] flex items-center justify-center transition-colors ${
                  disabled ? '' : 'cursor-pointer'
                } ${btnClasses}`}
              >
                {text}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

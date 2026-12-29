import React, { useState, useEffect, useCallback } from 'react';

interface MainCalculatorProps {
  mode: 'Standard' | 'Scientific';
  onAddHistory: (expression: string, result: string) => void;
}

const SCIENTIFIC_BUTTONS: string[][] = [
  ['sin', 'cos', 'tan', 'π', 'e'],
  ['asin', 'acos', 'atan', 'mod', 'exp'],
  ['x^y', '10^x', 'log', 'ln', 'n!'],
  ['√x', 'CE', 'C', '⌫', '÷'],
  ['x²', '7', '8', '9', '×'],
  ['¹/x', '4', '5', '6', '-'],
  ['|x|', '1', '2', '3', '+'],
  ['+/-', '0', '.', '00', '='],
];

const STANDARD_BUTTONS: string[][] = [
  ['%', 'CE', 'C', '⌫'],
  ['¹/x', 'x²', '²√x', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['+/-', '0', '.', '='],
];

const NUMBER_BUTTONS = new Set([
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '.',
  '00',
  '+/-',
]);

const OPERATOR_BUTTONS = new Set(['÷', '×', '-', '+', '=', 'mod', 'x^y']);

function formatNumber(num: number): string {
  if (!Number.isFinite(num) || Number.isNaN(num)) {
    throw new Error('Math error');
  }
  if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
    return num.toExponential(6);
  }
  if (Number.isInteger(num)) {
    return String(Math.trunc(num));
  }
  const fixed = num.toFixed(10).replace(/\.?0+$/, '');
  return fixed === '-0' ? '0' : fixed;
}

function factorial(n: number): number {
  if (n < 0 || !Number.isFinite(n) || n > 170) {
    throw new Error('Invalid factorial input');
  }
  const intVal = Math.trunc(n);
  let result = 1;
  for (let i = 2; i <= intVal; i++) {
    result *= i;
  }
  return result;
}

export const MainCalculator: React.FC<MainCalculatorProps> = ({ mode, onAddHistory }) => {
  const [currentValue, setCurrentValue] = useState('0');
  const [previousValue, setPreviousValue] = useState('');
  const [operator, setOperator] = useState('');
  const [historyExpression, setHistoryExpression] = useState('');
  const [newInput, setNewInput] = useState(true);
  const [errorState, setErrorState] = useState(false);

  const buttons = mode === 'Scientific' ? SCIENTIFIC_BUTTONS : STANDARD_BUTTONS;

  const computeBinary = (prevStr: string, currStr: string, op: string): { value: string; error?: string } => {
    try {
      const prev = parseFloat(prevStr);
      const curr = parseFloat(currStr);
      if (Number.isNaN(prev) || Number.isNaN(curr)) {
        return { value: 'Error', error: 'Error' };
      }

      let res = 0;
      switch (op) {
        case '+':
          res = prev + curr;
          break;
        case '-':
          res = prev - curr;
          break;
        case '×':
          res = prev * curr;
          break;
        case '÷':
          if (curr === 0) {
            return { value: 'Cannot divide by zero', error: 'Cannot divide by zero' };
          }
          res = prev / curr;
          break;
        case 'mod':
          if (curr === 0) {
            return { value: 'Cannot divide by zero', error: 'Cannot divide by zero' };
          }
          res = ((prev % curr) + curr) % curr;
          // Match Python modulo for same-sign/positive; standard JS % if negative matches remainder
          if (prev >= 0 && curr > 0) {
            res = prev % curr;
          } else {
            res = ((prev % curr) + curr) % curr;
          }
          break;
        case 'x^y':
          res = Math.pow(prev, curr);
          break;
        default:
          return { value: currStr };
      }
      return { value: formatNumber(res) };
    } catch {
      return { value: 'Error', error: 'Error' };
    }
  };

  const applyUnary = (valStr: string, operation: string): { value: string; isError: boolean } => {
    try {
      const val = parseFloat(valStr);
      if (Number.isNaN(val)) {
        return { value: 'Error', isError: true };
      }
      let res = 0;
      switch (operation) {
        case '%':
          res = val / 100;
          break;
        case '¹/x':
          if (val === 0) return { value: 'Cannot divide by zero', isError: true };
          res = 1 / val;
          break;
        case 'x²':
          res = val * val;
          break;
        case '²√x':
        case '√x':
          if (val < 0) return { value: 'Error', isError: true };
          res = Math.sqrt(val);
          break;
        case 'sin':
          res = Math.sin((val * Math.PI) / 180);
          break;
        case 'cos':
          res = Math.cos((val * Math.PI) / 180);
          break;
        case 'tan': {
          const rad = (val * Math.PI) / 180;
          if (Math.abs(Math.cos(rad)) < 1e-15) return { value: 'Error', isError: true };
          res = Math.tan(rad);
          break;
        }
        case 'asin':
          if (val < -1 || val > 1) return { value: 'Error', isError: true };
          res = (Math.asin(val) * 180) / Math.PI;
          break;
        case 'acos':
          if (val < -1 || val > 1) return { value: 'Error', isError: true };
          res = (Math.acos(val) * 180) / Math.PI;
          break;
        case 'atan':
          res = (Math.atan(val) * 180) / Math.PI;
          break;
        case 'log':
          if (val <= 0) return { value: 'Error', isError: true };
          res = Math.log10(val);
          break;
        case 'ln':
          if (val <= 0) return { value: 'Error', isError: true };
          res = Math.log(val);
          break;
        case 'n!':
          res = factorial(val);
          break;
        case '|x|':
          res = Math.abs(val);
          break;
        case '10^x':
          res = Math.pow(10, val);
          break;
        case 'exp':
          res = Math.exp(val);
          break;
        default:
          return { value: valStr, isError: false };
      }
      return { value: formatNumber(res), isError: false };
    } catch {
      return { value: 'Error', isError: true };
    }
  };

  const handleButtonClick = useCallback(
    (char: string) => {
      let activeCurrent = currentValue;
      let activeNewInput = newInput;
      if (errorState) {
        activeCurrent = '0';
        activeNewInput = true;
        setErrorState(false);
      }

      if (['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '00'].includes(char)) {
        if (activeNewInput || activeCurrent === '0') {
          setCurrentValue(char !== '00' ? char : '0');
          setNewInput(false);
        } else {
          setCurrentValue(activeCurrent + char);
        }
      } else if (char === '.') {
        if (activeNewInput) {
          setCurrentValue('0.');
          setNewInput(false);
        } else if (!activeCurrent.includes('.')) {
          setCurrentValue(activeCurrent + '.');
        }
      } else if (char === '⌫') {
        if (!activeNewInput) {
          const next = activeCurrent.slice(0, -1);
          if (next === '' || next === '-' || next === 'Error') {
            setCurrentValue('0');
            setNewInput(true);
          } else {
            setCurrentValue(next);
          }
        } else if (errorState) {
          setCurrentValue('0');
        }
      } else if (char === 'C') {
        setCurrentValue('0');
        setPreviousValue('');
        setOperator('');
        setHistoryExpression('');
        setNewInput(true);
      } else if (char === 'CE') {
        setCurrentValue('0');
        setNewInput(true);
      } else if (char === '+/-') {
        if (activeCurrent !== '0') {
          setCurrentValue(
            activeCurrent.startsWith('-') ? activeCurrent.slice(1) : '-' + activeCurrent
          );
        }
      } else if (char === 'π' || char === 'e') {
        setCurrentValue(String(char === 'π' ? Math.PI : Math.E));
        setNewInput(true);
      } else if (['+', '-', '×', '÷', 'mod', 'x^y'].includes(char)) {
        let nextPrev = activeCurrent;
        if (operator && !activeNewInput) {
          const calc = computeBinary(previousValue, activeCurrent, operator);
          if (calc.error) {
            setCurrentValue(calc.error);
            setErrorState(true);
            setNewInput(true);
            setOperator('');
            setPreviousValue('');
            return;
          }
          nextPrev = calc.value;
          setCurrentValue(calc.value);
        }
        setPreviousValue(nextPrev);
        setOperator(char);
        setHistoryExpression(`${nextPrev} ${char}`);
        setNewInput(true);
      } else if (char === '=') {
        if (operator) {
          const oldExpr = `${previousValue} ${operator} ${activeCurrent} =`;
          const calc = computeBinary(previousValue, activeCurrent, operator);
          setHistoryExpression(oldExpr);
          if (calc.error) {
            setCurrentValue(calc.error);
            setErrorState(true);
          } else {
            setCurrentValue(calc.value);
            setPreviousValue(calc.value);
            onAddHistory(oldExpr, calc.value);
          }
          setOperator('');
          setNewInput(true);
        }
      } else {
        const res = applyUnary(activeCurrent, char);
        setCurrentValue(res.value);
        setErrorState(res.isError);
        setNewInput(true);
      }
    },
    [currentValue, newInput, errorState, operator, previousValue, onAddHistory]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        handleButtonClick(e.key);
      } else if (e.key === '.') {
        handleButtonClick('.');
      } else if (e.key === '+') {
        handleButtonClick('+');
      } else if (e.key === '-') {
        handleButtonClick('-');
      } else if (e.key === '*') {
        handleButtonClick('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleButtonClick('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleButtonClick('=');
      } else if (e.key === 'Backspace') {
        handleButtonClick('⌫');
      } else if (e.key === 'Escape') {
        handleButtonClick('C');
      } else if (e.key === '%' && mode === 'Standard') {
        handleButtonClick('%');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleButtonClick, mode]);

  return (
    <div className="flex flex-col h-full w-full select-none">
      {/* Display Area */}
      <div className="px-4 pb-3 pt-1 flex flex-col justify-end min-h-[108px]">
        <div
          className="text-right text-[14px] text-[#A0A0A0] min-h-[22px] truncate"
          title={historyExpression}
        >
          {historyExpression}
        </div>
        <div
          className={`text-right font-bold text-white leading-tight truncate ${
            currentValue.length > 14 ? 'text-[30px]' : 'text-[48px]'
          }`}
          title={currentValue}
        >
          {currentValue}
        </div>
      </div>

      {/* Button Grid */}
      <div
        className={`flex-1 grid gap-1 p-1 ${
          mode === 'Scientific' ? 'grid-cols-5 grid-rows-8' : 'grid-cols-4 grid-rows-6'
        }`}
      >
        {buttons.flat().map((text, idx) => {
          const isNum = NUMBER_BUTTONS.has(text);
          const isOp = OPERATOR_BUTTONS.has(text);
          const isEquals = text === '=';

          let colorClasses =
            'bg-[#2D2D2D] hover:bg-[#3A3A3A] active:bg-[#444444] text-white';
          if (isNum) {
            colorClasses =
              'bg-[#353535] hover:bg-[#404040] active:bg-[#4A4A4A] text-white';
          }
          if (isOp && !isEquals) {
            colorClasses =
              'bg-[#2D2D2D] hover:bg-[#3A3A3A] active:bg-[#444444] text-[#4CC2FF]';
          }
          if (isEquals) {
            colorClasses =
              'bg-[#0078D7] hover:bg-[#005A9E] active:bg-[#004A84] text-white';
          }

          const fontSizeClass = isEquals
            ? 'text-[26px]'
            : text.length > 2
            ? 'text-[17px]'
            : 'text-[22px]';

          return (
            <button
              key={`${text}-${idx}`}
              type="button"
              onClick={() => handleButtonClick(text)}
              className={`rounded-[6px] flex items-center justify-center transition-colors cursor-pointer font-normal ${colorClasses} ${fontSizeClass}`}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
};

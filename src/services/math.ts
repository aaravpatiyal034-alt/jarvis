/**
 * Safe recursive-descent arithmetic evaluator (no eval / Function constructor).
 * Supports +, -, *, /, %, parentheses, unary minus, and decimals.
 */
export function evaluateExpression(rawInput: string): number | null {
  const input = rawInput.replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!input || !/^[0-9+\-*/().%]+$/.test(input)) {
    return null;
  }

  let index = 0;

  function peek(): string {
    return input[index] ?? '';
  }

  function consume(): string {
    const ch = input[index] ?? '';
    index += 1;
    return ch;
  }

  function parseExpression(): number | null {
    let value = parseTerm();
    if (value === null) return null;

    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      value = op === '+' ? value + right : value - right;
    }
    return value;
  }

  function parseTerm(): number | null {
    let value = parseFactor();
    if (value === null) return null;

    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parseFactor();
      if (right === null) return null;
      if ((op === '/' || op === '%') && right === 0) return null;
      if (op === '*') value *= right;
      else if (op === '/') value /= right;
      else value %= right;
    }
    return value;
  }

  function parseFactor(): number | null {
    if (peek() === '-') {
      consume();
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (val === null || peek() !== ')') return null;
      consume();
      return val;
    }
    return parseNumber();
  }

  function parseNumber(): number | null {
    const start = index;
    let seenDot = false;
    while (index < input.length) {
      const ch = input[index];
      if (ch >= '0' && ch <= '9') {
        index += 1;
      } else if (ch === '.' && !seenDot) {
        seenDot = true;
        index += 1;
      } else {
        break;
      }
    }
    if (index === start) return null;
    const parsed = Number(input.slice(start, index));
    return Number.isFinite(parsed) ? parsed : null;
  }

  const result = parseExpression();
  if (result === null || index !== input.length || !Number.isFinite(result)) {
    return null;
  }
  return Math.round(result * 1e8) / 1e8;
}

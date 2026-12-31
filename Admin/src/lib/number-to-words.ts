/**
 * Convert number to English Words (supports BDT/Taka, USD/Dollars, or neutral NONE).
 */
export function numberToWords(
  num: number | string | null | undefined,
  currency: string = "NONE"
): string {
  const unit =
    currency === "USD"
      ? "Dollars Only."
      : currency === "BDT"
        ? "Taka Only."
        : "Only.";

  const singularUnit =
    currency === "USD"
      ? "Dollar Only."
      : currency === "BDT"
        ? "Taka Only."
        : "Only.";

  if (num === null || num === undefined) return `Zero ${unit}`;
  const n = Math.round(Number(num) || 0);
  if (n === 0) return `Zero ${unit}`;
  if (n < 0) return "Negative " + numberToWords(-n, currency);

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  function convertBelowThousand(val: number): string {
    let s = "";
    if (val >= 100) {
      s += ones[Math.floor(val / 100)] + " Hundred ";
      val %= 100;
    }
    if (val >= 20) {
      s += tens[Math.floor(val / 10)];
      if (val % 10 > 0) {
        s += "-" + ones[val % 10];
      }
      s += " ";
    } else if (val > 0) {
      s += ones[val] + " ";
    }
    return s.trim();
  }

  let result = "";
  let remaining = n;

  if (currency === "USD") {
    // International number system: Billion, Million, Thousand
    const billion = Math.floor(remaining / 1000000000);
    if (billion > 0) {
      result += convertBelowThousand(billion) + " Billion ";
      remaining %= 1000000000;
    }

    const million = Math.floor(remaining / 1000000);
    if (million > 0) {
      result += convertBelowThousand(million) + " Million ";
      remaining %= 1000000;
    }

    const thousand = Math.floor(remaining / 1000);
    if (thousand > 0) {
      result += convertBelowThousand(thousand) + " Thousand ";
      remaining %= 1000;
    }
  } else {
    // South Asian number system: Crore, Lakh, Thousand
    const crore = Math.floor(remaining / 10000000);
    if (crore > 0) {
      result += convertBelowThousand(crore) + " Crore ";
      remaining %= 10000000;
    }

    const lakh = Math.floor(remaining / 100000);
    if (lakh > 0) {
      result += convertBelowThousand(lakh) + " Lakh ";
      remaining %= 100000;
    }

    const thousand = Math.floor(remaining / 1000);
    if (thousand > 0) {
      result += convertBelowThousand(thousand) + " Thousand ";
      remaining %= 1000;
    }
  }

  if (remaining > 0) {
    result += convertBelowThousand(remaining) + " ";
  }

  return `${result.trim()} ${n === 1 ? singularUnit : unit}`;
}

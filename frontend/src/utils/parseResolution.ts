import type { ResolutionDetails } from "../types";

export function parseResolution(text: string): ResolutionDetails {
  const eligible =
    /not eligible|no compensation|extraordinary circumstances/i.test(text)
      ? false
      : /eligible|entitled|compensation due|€\d+/i.test(text)
        ? true
        : null;

  const compensationMatch = text.match(/€\s?(\d{2,3})/);
  const compensation = compensationMatch ? `€${compensationMatch[1]}` : null;

  const dutyOfCare: string[] = [];
  if (/meal|voucher|refreshment/i.test(text)) dutyOfCare.push("Meal vouchers");
  if (/hotel|overnight|accommodation/i.test(text))
    dutyOfCare.push("Hotel accommodation");
  if (/transport|shuttle|taxi/i.test(text))
    dutyOfCare.push("Airport transport");
  if (/call|email|communication/i.test(text))
    dutyOfCare.push("Communication allowance");

  const rebookingMatch = text.match(
    /rebook(?:ed|ing)?[^.!\n]{0,120}/i,
  );
  const rebooking = rebookingMatch?.[0] ?? null;

  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 20)
    .slice(0, 3);

  return {
    eligible,
    compensation,
    dutyOfCare,
    rebooking,
    summary: sentences.join(" ") || text.slice(0, 280),
  };
}

export const QUICK_PROMPTS = [
  {
    label: "Cancelled flight",
    text: "My flight BA234 from London Heathrow to Madrid was cancelled this morning. I have a connecting flight booked and I'm travelling with my family in business class. I want compensation and rebooking.",
  },
  {
    label: "Long delay",
    text: "Flight EZY8821 from Gatwick to Barcelona is delayed over 4 hours. I'm stuck at the airport and need meals, and I believe I'm owed EC261 compensation.",
  },
  {
    label: "Missed connection",
    text: "I missed my connection in Amsterdam. I was flying LHR to AMS to Madrid on one booking. The first leg was delayed and now I'm stranded overnight.",
  },
];

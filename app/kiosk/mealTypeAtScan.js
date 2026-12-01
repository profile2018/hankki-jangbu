export function mealTypeAtScan(now = new Date()) {
 const hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Seoul",hour:"2-digit",hourCycle:"h23"}).format(now));
 return hour<15?"lunch":"dinner";
}

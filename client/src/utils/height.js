const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;

export function cmToFeetInches(cm) {
  if (cm === null || cm === undefined || cm === '') return { feet: '', inches: '' };
  const totalInches = Math.round(Number(cm) / CM_PER_INCH);
  return {
    feet: String(Math.floor(totalInches / INCHES_PER_FOOT)),
    inches: String(totalInches % INCHES_PER_FOOT),
  };
}

export function feetInchesToCm(feet, inches) {
  if ((feet === '' || feet === null || feet === undefined) && (inches === '' || inches === null || inches === undefined)) {
    return null;
  }

  const feetValue = Number(feet || 0);
  const inchesValue = Number(inches || 0);
  if (!Number.isInteger(feetValue) || !Number.isInteger(inchesValue) || feetValue < 0 || inchesValue < 0 || inchesValue > 11) {
    return Number.NaN;
  }

  return Math.round((feetValue * INCHES_PER_FOOT + inchesValue) * CM_PER_INCH * 10) / 10;
}

export function formatHeight(cm) {
  const { feet, inches } = cmToFeetInches(cm);
  return feet === '' ? '' : `${feet}' ${inches}\"`;
}

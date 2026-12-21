const OTP_API_BASE = 'https://2factor.in/API/V1';
const REQUEST_TIMEOUT_MS = 10_000;

function providerError(code, response, details, redactValues = []) {
  let safeDetails = typeof details === 'string' ? details : '2Factor rejected the request.';
  for (const value of redactValues) {
    if (typeof value === 'string' && value) safeDetails = safeDetails.replaceAll(value, '[redacted]');
  }
  safeDetails = safeDetails.slice(0, 240);

  const error = new Error(safeDetails);
  error.code = code;
  error.providerHttpStatus = response?.status ?? null;
  error.providerDetail = safeDetails;
  return error;
}

function getApiKey() {
  const apiKey = process.env.TWOFACTOR_API_KEY?.trim();
  if (!apiKey) {
    const error = new Error('2Factor OTP is not configured.');
    error.code = 'TWOFACTOR_NOT_CONFIGURED';
    throw error;
  }
  return apiKey;
}

async function requestOtpApi(url, code, redactValues) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    const rawBody = await response.text();
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = null;
    }

    if (!response.ok || !body || typeof body !== 'object') {
      throw providerError(
        code,
        response,
        typeof body?.Details === 'string'
          ? body.Details
          : rawBody || '2Factor returned an invalid response.',
        redactValues
      );
    }

    return { response, body };
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('2Factor OTP request timed out.');
      timeoutError.code = 'TWOFACTOR_TIMEOUT';
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

/** Send an AUTOGEN OTP using the legacy SMS API used by the working app. */
export async function sendLoginOtp({ phone }) {
  const apiKey = getApiKey();
  const phoneDigits = phone.startsWith('+') ? phone.slice(1) : phone;
  const url = `${OTP_API_BASE}/${encodeURIComponent(apiKey)}`
    + `/SMS/${encodeURIComponent(phoneDigits)}/AUTOGEN`;
  const { response, body } = await requestOtpApi(url, 'TWOFACTOR_SEND_FAILED', [apiKey, phone]);
  const status = String(body.Status ?? body.status ?? '').toLowerCase();
  const sessionId = body.Details ?? body.session_id;

  if (status !== 'success' || typeof sessionId !== 'string' || !sessionId) {
    throw providerError(
      'TWOFACTOR_SEND_FAILED',
      response,
      typeof body.Details === 'string' ? body.Details : '2Factor did not return an OTP session.',
      [apiKey, phone]
    );
  }

  return sessionId;
}

/** Verify the submitted code with the provider's session. */
export async function verifyLoginOtp({ sessionId, code }) {
  const apiKey = getApiKey();
  const url = `${OTP_API_BASE}/${encodeURIComponent(apiKey)}`
    + `/SMS/VERIFY/${encodeURIComponent(sessionId)}/${encodeURIComponent(code)}`;
  const { body } = await requestOtpApi(url, 'TWOFACTOR_VERIFY_FAILED', [apiKey, sessionId, code]);
  const status = String(body.Status ?? body.status ?? '').toLowerCase();
  const details = String(body.Details ?? body.details ?? '').toLowerCase();

  return status === 'success' && details === 'otp matched';
}

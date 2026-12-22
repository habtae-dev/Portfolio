export const errMsg = (err) =>
  err?.response?.data?.details?.map((d) => d.message).join('; ') || err?.userMessage || err?.message || 'Error';

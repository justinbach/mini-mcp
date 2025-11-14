function validateSubmitPayload(body) {
  if (!body || typeof body !== 'object') {
    return { error: new Error('Body must be a JSON object') };
  }
  const { text } = body;
  if (typeof text !== 'string' || text.trim().length === 0) {
    return { error: new Error('"text" must be a non-empty string') };
  }
  if (text.length > 5000) {
    return { error: new Error('"text" too long (max 5000 chars)') };
  }
  return { value: { text } };
}

module.exports = { validateSubmitPayload };

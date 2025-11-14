function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function simulateLlmCall(text) {
  // Simulate tokenization and processing
  await delay(500);
  const tokens = text.trim().split(/\s+/);
  await delay(700);
  // Produce a simple transformation as a "result"
  const summary = `len=${text.length}; tokens=${tokens.length}`;
  const reversed = text.split('').reverse().join('');
  await delay(300);
  return `summary: ${summary} | reversed: ${reversed}`;
}

module.exports = { simulateLlmCall };

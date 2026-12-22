export default function ResultBox({ result }) {
  if (!result) return null;

  // If the result is only a plain status message, show it without JSON braces.
  if (typeof result === 'object' && result !== null && typeof result.message === 'string') {
    const keys = Object.keys(result);
    const onlyStatus = keys.every((k) => k === 'message' || k === 'status');
    if (onlyStatus) {
      return <div className="result-box">{result.message}</div>;
    }
  }

  let text;
  try {
    text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
  } catch {
    text = String(result);
  }
  return <div className="result-box">{text}</div>;
}

export default function ResultBox({ result }) {
  if (!result) return null;
  let text;
  try {
    text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
  } catch {
    text = String(result);
  }
  return <div className="result-box">{text}</div>;
}

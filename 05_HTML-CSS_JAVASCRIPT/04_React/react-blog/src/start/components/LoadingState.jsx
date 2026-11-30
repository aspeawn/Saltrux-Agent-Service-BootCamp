export default function LoadingState({ message = "불러오는 중입니다." }) {
  return (
    <p className="loading" role="status" aria-live="polite" aria-busy="true">
      {message}
    </p>
  );
}

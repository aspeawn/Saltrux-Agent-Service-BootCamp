export default function ErrorState({
  message = "데이터를 불러오지 못했습니다.",
  onRetry,
}) {
  return (
    <div className="error" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button className="btn" type="button" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  );
}

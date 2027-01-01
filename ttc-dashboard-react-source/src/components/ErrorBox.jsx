export default function ErrorBox({ error }) {
  return (
    <div className="msg" role="alert">
      <b>Something went wrong.</b> {error.message}
    </div>
  );
}

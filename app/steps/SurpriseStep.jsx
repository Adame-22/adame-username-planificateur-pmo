export default function SurpriseStep({ onNext }) {
  return (
    <>
      <p className="emoji-row">😭</p>
      <h1>Attends... t&apos;as vraiment dit oui ??</h1>
      <p className="subtitle">J&apos;étais tellement prêt à ce que tu dises non 😅</p>
      <button type="button" className="btn btn-primary" onClick={onNext}>
        Okay okay ! →
      </button>
    </>
  );
}

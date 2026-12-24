export function ExamBadges({ exams }) {
  return (
    <span className="badges">
      {exams.map(({ id, name }) => (
        <span key={id} className="badge">
          {name}
        </span>
      ))}
    </span>
  );
}

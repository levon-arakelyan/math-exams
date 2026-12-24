export function LessonSection({ title, children }) {
  return (
    <section className="lesson-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

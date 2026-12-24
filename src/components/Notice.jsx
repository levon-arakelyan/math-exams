export function Notice({ isError = false, children }) {
  return <p className={isError ? 'notice is-error' : 'notice'}>{children}</p>;
}

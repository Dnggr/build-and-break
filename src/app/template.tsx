/**
 * Re-mounts on every navigation, so each page settles in with a short slide. It stays
 * fully visible while it moves: a fade would hide the page for the first moments.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}

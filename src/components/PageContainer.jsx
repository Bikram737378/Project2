/**
 * Shared layout wrapper for auth pages (Signup, Login).
 * Use for consistent spacing and background across pages.
 */
export default function PageContainer({ children, className = "" }) {
  return (
    <div
      className={`min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 ${className}`}
    >
      {children}
    </div>
  );
}

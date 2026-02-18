// Root page - middleware redirects to /login or /dashboard
// This component exists as a fallback but should never render
export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
    </div>
  );
}

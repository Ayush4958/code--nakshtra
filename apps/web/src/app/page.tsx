export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-background">
      <main className="flex flex-col items-center gap-8">
        <h1 className="text-5xl md:text-7xl font-heading text-primary tracking-tight">
          FlowPilot AI
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground max-w-[600px] font-sans">
          Autonomous Operations AI for Small Businesses.
        </p>
        <div className="flex gap-4 items-center flex-col sm:flex-row mt-8">
          <a
            className="rounded-xl border border-transparent transition-colors flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 text-lg h-12 px-8 font-semibold font-sans"
            href="/dashboard"
          >
            Go to Dashboard
          </a>
        </div>
      </main>
    </div>
  );
}

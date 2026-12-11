export function LoadingScreen() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 text-muted-foreground">
      <div className="inline-grid size-14 place-items-center rounded-xl bg-primary pr-1 font-heading text-[22px] font-extrabold tracking-[-0.13em] text-white">
        O.
      </div>
      <p className="text-sm">Preparando seu espaço...</p>
    </main>
  );
}

import type { ReactNode } from "react";

// Equivalente local del OneScreen del Space: una sola pantalla a todo el
// alto visible (en el APK, pantalla completa horizontal sin bordes).
// Fill es la zona que se encoge; el juego ya trae sus controles dentro.

function Fill({ children }: { children: ReactNode }) {
  return <div className="relative min-h-0 flex-1">{children}</div>;
}

export function OneScreen({
  children,
  maxWidth = "100%",
}: {
  children: ReactNode;
  maxWidth?: string;
}) {
  return (
    <div
      className="mx-auto flex w-full flex-col overflow-hidden"
      style={{ height: "100dvh", maxWidth }}
    >
      {children}
    </div>
  );
}

OneScreen.Fill = Fill;

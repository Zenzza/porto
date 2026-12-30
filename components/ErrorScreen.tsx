import type { ReactNode } from "react";

interface ErrorScreenProps {
  title: string;
  text: ReactNode;
  /** Shows where it went wrong, one of components/ErrorPictures.tsx. The error code is in it. */
  picture: ReactNode;
  /** The ways out: a button first, then links. */
  children: ReactNode;
}

/** See "Error pages" in app/globals.css. */
export function ErrorScreen({ title, text, picture, children }: ErrorScreenProps) {
  return (
    <main id="main-content" tabIndex={-1} className="cobalt write wrong">
      <div>
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="cta">{children}</div>
      </div>
      {picture}
    </main>
  );
}

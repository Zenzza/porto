/**
 * Label that rolls over to a coloured face, inside a link or button with the class "roll".
 * Buttons are in English on an Indonesian page, hence the lang.
 */
export function Roll({ children }: { children: string }) {
  return (
    <span data-t={children} lang="en">
      <i>{children}</i>
    </span>
  );
}

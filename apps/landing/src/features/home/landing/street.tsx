import { useMessages } from "#i18n";

import street from "./art/street.webp";

/** A small street of shops going by under the words. */
export function Street() {
  const { a11y } = useMessages();

  return (
    <div className="landing-street" role="img" aria-label={a11y.street}>
      <div style={{ backgroundImage: `url(${street})` }} />
    </div>
  );
}

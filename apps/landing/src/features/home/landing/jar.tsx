import { useState } from "react";

import { useMessages } from "#i18n";

import one from "./art/posy-1.webp";
import two from "./art/posy-2.webp";
import three from "./art/posy-3.webp";
import four from "./art/posy-4.webp";

const JARS = [one, two, three, four];

/** A small painted jar of flowers, fresh each day and on each click. */
export function Jar() {
  const { a11y } = useMessages();
  const [jar, setJar] = useState(() => Math.floor(Date.now() / 86_400_000) % JARS.length);

  return (
    <button
      type="button"
      aria-label={a11y.changeFlowers}
      onClick={() => setJar((value) => (value + 1) % JARS.length)}
    >
      {JARS.map((src, index) => (
        <img key={src} src={src} alt="" data-shown={index === jar ? "" : undefined} />
      ))}
    </button>
  );
}

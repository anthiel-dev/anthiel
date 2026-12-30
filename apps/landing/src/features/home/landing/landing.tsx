import { ScriptOnce } from "@tanstack/react-router";
import { useLayoutEffect, useRef, useState } from "react";

import { LanguageSwitcher, useLocale } from "#i18n";

import { Jar } from "./jar";
import { Letter } from "./letter";
import { pickScene, type Scene } from "./scene";
import { Seeds } from "./seeds";
import { Street } from "./street";

/** One screen of words, in one of three scenes: a different one on each refresh. */
export function Landing() {
  const { locale } = useLocale();
  const [scene, setScene] = useState<Scene | null>(null);
  const blooming = useRef(false);

  useLayoutEffect(() => setScene(pickScene()), []);

  return (
    <div className="landing">
      <ScriptOnce>{`(${pickScene.toString()})()`}</ScriptOnce>
      {scene === "seeds" ? <Seeds blooming={blooming} /> : null}
      <div className="landing-languages">
        <LanguageSwitcher locale={locale} />
      </div>
      <main className="landing-group">
        <div className="landing-jar">{scene === "posy" ? <Jar /> : null}</div>
        <Letter
          onHello={(on) => {
            blooming.current = on;
          }}
        />
      </main>
      {scene === "street" ? <Street /> : null}
    </div>
  );
}

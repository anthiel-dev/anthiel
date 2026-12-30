import { useEffect, useState } from "react";

import { useMessages } from "#i18n";

const CLOCK = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** Batam and Jakarta's time. Empty in the prerendered page, which can't know it. */
function useLocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(CLOCK.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return time;
}

export function Letter({ onHello }: { onHello: (on: boolean) => void }) {
  const { letter } = useMessages();
  const time = useLocalTime();
  const mail = `mailto:hi@an-thiel.com?subject=${encodeURIComponent(letter.mailSubject)}&body=${encodeURIComponent(`${letter.mailGreeting}\n\n`)}`;

  return (
    <div className="landing-letter">
      <h1>
        {letter.hello} <span className="landing-name">anthiel</span>
      </h1>
      <p>{letter.about}</p>
      <p>{letter.invite}</p>
      <p>
        {letter.timeBefore}
        <time>{time}</time>
        {letter.timeAfter}
      </p>
      <a
        href={mail}
        onPointerEnter={() => onHello(true)}
        onPointerLeave={() => onHello(false)}
        onFocus={() => onHello(true)}
        onBlur={() => onHello(false)}
      >
        {letter.sayHello}
      </a>
    </div>
  );
}

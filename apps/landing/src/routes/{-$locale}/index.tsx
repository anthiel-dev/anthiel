import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { Landing } from "#features/home/landing/landing";
import {
  DEFAULT_LOCALE,
  LocaleProvider,
  LocaleRedirect,
  getMessages,
  localePath,
  parseLocaleParam,
  type Locale,
} from "#i18n";
import { organizationJsonLd, pageMeta, websiteJsonLd } from "#lib/page-meta";

export const Route = createFileRoute("/{-$locale}/")({
  beforeLoad: ({ params }) => {
    const parsed = parseLocaleParam(params.locale);
    if (parsed === null) throw notFound();
    if (params.locale === "en") {
      throw redirect({ to: "/{-$locale}", replace: true });
    }
    return { locale: parsed };
  },
  head: ({ params }) => {
    const locale = parseLocaleParam(params.locale) ?? DEFAULT_LOCALE;
    const messages = getMessages(locale);
    const path = localePath(locale);

    return {
      ...pageMeta({
        title: messages.meta.title,
        description: messages.meta.description,
        path,
        locale,
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify([organizationJsonLd(locale), websiteJsonLd(locale)]),
        },
      ],
    };
  },
  component: HomePage,
});

function HomePage() {
  const { locale } = Route.useRouteContext() as { locale: Locale };

  return (
    <LocaleProvider locale={locale}>
      <LocaleRedirect locale={locale} />
      <Landing />
    </LocaleProvider>
  );
}

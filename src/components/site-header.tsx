import Link from "next/link";
import { HeaderSearch } from "@/components/header-search";
import { AccountMenu } from "@/components/account-menu";
import { ArrowLeftIcon, LogoIcon } from "@/components/icons";
import { releasedTitles, titles } from "@/data/titles";
import { getTitleHref } from "@/lib/media";

const navItems = [
  { href: "/#timeline", label: "تایم‌لاین" },
  { href: "/people", label: "بازیگران" },
  { href: "/codex", label: "دانشنامه" },
  { href: "/#sagas", label: "ساگاها" },
  { href: "/#about", label: "درباره" },
];

const searchItems = titles.map((item) => ({
  href: getTitleHref(item),
  title: item.title,
  titleFa: item.titleFa,
  detail: item.kind === "series"
    ? `فصل ${item.seasonNumber.toLocaleString("fa-IR")}`
    : item.releaseDate.slice(0, 4),
}));

export function SiteHeader() {
  const latest = releasedTitles[releasedTitles.length - 1];

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href="/" className="brand" aria-label="MCU Timeline — صفحه اصلی">
          <LogoIcon className="brand__mark" />
          <span className="brand__text">
            MCU
            <small>تایم‌لاین</small>
          </span>
        </Link>

        <nav className="site-nav" aria-label="ناوبری اصلی">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          {latest ? (
            <Link className="header-cta header-cta--latest" href={getTitleHref(latest)}>
              آخرین انتشار
              <ArrowLeftIcon aria-hidden="true" />
            </Link>
          ) : null}
          <HeaderSearch items={searchItems} />
          <AccountMenu />
        </div>
      </div>

      <nav className="site-header__mobile container" aria-label="ناوبری موبایل">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

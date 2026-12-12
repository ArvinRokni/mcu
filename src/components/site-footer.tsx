import Link from "next/link";
import { LogoIcon } from "@/components/icons";
import { siteRepo } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Link href="/" className="brand" aria-label="MCU Timeline — صفحه اصلی">
              <LogoIcon className="brand__mark" />
              <span className="brand__text">
                MCU
                <small>تایم‌لاین</small>
              </span>
            </Link>
            <p>
              گاه‌شمار کامل فیلم‌ها و سریال‌های دنیای سینمایی مارول، از آیرون‌من در سال ۲۰۰۸
              تا نبردهای چندجهانی؛ همراه با اطلاعات کارگردان یا سازنده، تاریخ انتشار و
              بازیگران هر اثر.
            </p>
          </div>

          <div>
            <h2 className="site-footer__title">بخش‌ها</h2>
            <div className="site-footer__links">
              <Link href="/#timeline">تایم‌لاین فیلم‌ها و سریال‌ها</Link>
              <Link href="/#sagas">ساگاها و فازها</Link>
              <Link href="/#about">درباره پروژه</Link>
            </div>
          </div>

          <div>
            <h2 className="site-footer__title">ساگاها</h2>
            <div className="site-footer__links">
              <Link href="/#phase-1">ساگای بی‌نهایت</Link>
              <Link href="/#phase-4">ساگای چندجهانی</Link>
              <Link href="/#timeline">همه آثار</Link>
            </div>
          </div>
        </div>

        <p className="site-footer__note" style={{ marginBlockStart: "1.6rem" }}>
          این وب‌سایت یک پروژه هواداری و مستقل است و هیچ وابستگی رسمی به Marvel Studios یا
          Disney ندارد. تمامی نام‌ها و نشان‌های تجاری متعلق به صاحبان آن‌هاست. پوسترها
          طراحی تایپوگرافیک اختصاصی این پروژه هستند.
        </p>

        <div className="site-footer__bottom">
          <span>© ۲۰۲۶ MCU Timeline — ساخته‌شده برای عاشقان دنیای مارول</span>
          <a href={siteRepo} target="_blank" rel="noreferrer noopener">
            کد پروژه در GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { ArrowLeftIcon, FilmIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="container">
      <div className="not-found">
        <span className="not-found__code">404</span>
        <h1 className="not-found__title">این صحنه در فیلم‌نامه نیست</h1>
        <p className="not-found__text">
          صفحه‌ای که دنبالش بودید پیدا نشد. ممکن است نشانی تغییر کرده باشد یا این فیلم هنوز
          به تایم‌لاین اضافه نشده باشد.
        </p>
        <div className="not-found__actions">
          <Link className="btn btn--primary" href="/">
            بازگشت به صفحه اصلی
            <ArrowLeftIcon aria-hidden="true" />
          </Link>
          <Link className="btn btn--ghost" href="/#timeline">
            <FilmIcon aria-hidden="true" />
            دیدن تایم‌لاین فیلم‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}

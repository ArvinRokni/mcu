import type { Metadata } from "next";
import { FilmIcon, InfoIcon, LayersIcon, UsersIcon } from "@/components/icons";
import { Hero } from "@/components/hero";
import { Reveal } from "@/components/reveal";
import { SagaOverview } from "@/components/saga-overview";
import { TimelineExplorer } from "@/components/timeline-explorer";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
  },
};

const aboutCards = [
  {
    icon: FilmIcon,
    title: "ترتیب انتشار، نه ترتیب داستان",
    text: "همه فیلم‌ها و سریال‌ها بر اساس تاریخ انتشار رسمی مرتب شده‌اند؛ همان ترتیبی که مخاطبان تجربه کردند. شماره فیلم‌ها و فصل سریال‌ها روی گره تایم‌لاین نمایش داده می‌شود.",
  },
  {
    icon: LayersIcon,
    title: "شش فاز در دو ساگا",
    text: "فازهای یک تا سه ساگای بی‌نهایت و فازهای چهار تا شش ساگای چندجهانی را می‌سازند. رنگ هر فاز، هویت بصری بخش‌های همان فاز است.",
  },
  {
    icon: UsersIcon,
    title: "جزئیات کامل هر اثر",
    text: "با انتخاب هر فیلم یا سریال، صفحه اختصاصی آن باز می‌شود: کارگردان یا سازنده، تاریخ انتشار، مدت زمان یا تعداد قسمت، خلاصه داستان، بازیگران اصلی و ناوبری اثر قبلی و بعدی.",
  },
];

export default function Home() {
  return (
    <>
      <Hero />
      <SagaOverview />
      <TimelineExplorer />

      <section className="section" id="about" aria-labelledby="about-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">ABOUT THIS PROJECT</span>
            <h2 className="section-title" id="about-title">
              راهنمای این تایم‌لاین
            </h2>
            <p className="section-lead">
              این پروژه یک مرجع سریع و فارسی برای دنبال‌کردن فیلم‌ها و سریال‌های مارول است؛
              ساخته‌شده برای اینکه بدانید کدام اثر را کجا ببینید و هر کدام چه کسانی را روی
              پرده آورده است.
            </p>
          </div>

          <Reveal>
            <div className="about-grid">
              {aboutCards.map(({ icon: Icon, title, text }) => (
                <article className="about-card" key={title}>
                  <span className="about-card__icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </Reveal>

          <div className="about-note">
            <InfoIcon aria-hidden="true" />
            <p>
              اطلاعات این سایت بر اساس انتشارهای رسمی تا دسامبر ۲۰۲۶ تنظیم شده است. این
              وب‌سایت پروژه‌ای مستقل و هواداری است و وابستگی رسمی به Marvel Studios یا
              Disney ندارد. پوسترها طراحی‌های تایپوگرافیک اختصاصی همین سایت هستند.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

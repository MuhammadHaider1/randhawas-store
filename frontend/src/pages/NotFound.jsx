import { Link } from 'react-router-dom'
import { HiOutlineArrowLeft, HiOutlineHome, HiOutlineSparkles } from 'react-icons/hi'
import Seo from '../components/seo/Seo'

export default function NotFound() {
  return (
    <>
      <Seo
        title="Page Not Found – HR’s Hub"
        description="The page you’re looking for could not be found. Explore HR’s Hub for premium women’s fashion in Pakistan."
        robots="noindex, follow"
      />
      <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:py-28">
        <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-primary-200/35 blur-3xl dark:bg-primary-900/20" aria-hidden="true" />
        <div className="relative mx-auto max-w-xl text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">
            <HiOutlineSparkles size={34} />
          </span>
          <p className="section-eyebrow mx-auto mt-6 justify-center">404 · Page not found</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-ink sm:text-5xl">
            This page has moved on.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-soft sm:text-[15px]">
            The link may be old or the page may no longer exist. Discover our latest curated pieces instead.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary !px-7 !py-3.5">
              <HiOutlineHome size={17} /> Back to Home
            </Link>
            <Link to="/shop" className="btn-outline !px-7 !py-3.5">
              <HiOutlineArrowLeft size={17} /> Browse the Shop
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

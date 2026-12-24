const message = 'JazzCash • NayaPay • Bank Transfer • Styling Help on WhatsApp: +92 341 6275384 • Flat PKR 300 Shipping Nationwide'

export default function AnnouncementBar() {
  const half = [0, 1, 2]
  const loop = [...half, ...half]

  return (
    <div className="relative overflow-hidden border-b border-primary-700/60 bg-primary-600 text-[#FAF7F2]">
      <div className="marquee-wrap mask-fade-x flex">
        <div className="flex w-max animate-marquee items-center py-2.5">
          {loop.map((i) => (
            <span
              key={i}
              className="flex items-center whitespace-nowrap px-7 text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF7F2]/95 sm:text-[10.5px] sm:tracking-[0.22em]"
            >
              {message}
              <span className="ml-14 text-luxury-gold" aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

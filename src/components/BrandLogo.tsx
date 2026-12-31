import { SITE } from "@/data/site";

export function BrandLogo({
  theme = "light",
  showSince = true,
  className = "",
}: {
  theme?: "light" | "dark";
  showSince?: boolean;
  className?: string;
}) {
  const textColor = theme === "dark" ? "text-white" : "text-slate-900";
  const subColor = theme === "dark" ? "text-slate-300" : "text-slate-600";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Clean vector mark matching the client's pink house, teal broom & four sparkles */}
      <svg
        width="40"
        height="36"
        viewBox="0 0 80 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9 w-10 shrink-0"
      >
        <path
          d="M40 5L6 32H18L40 14.5L62 32H74L40 5Z"
          fill="#EC4899"
        />
        <path
          d="M40 18.5L18 35.5V59C18 63.4183 21.5817 67 26 67H54C58.4183 67 62 63.4183 62 59V35.5L40 18.5Z"
          fill="#F472B6"
        />
        <path
          d="M58.5 11.5C59.3 10.4 60.9 10.2 61.9 11C62.9 11.8 63 13.3 62.2 14.4L44.8 38.5L41 35.7L58.5 11.5Z"
          fill="#256D7F"
        />
        <path
          d="M40.3 36.2L45.1 39.7L43.2 42.3L38.4 38.8L40.3 36.2Z"
          fill="#EFF8FA"
        />
        <path
          d="M37.5 39.8L42.8 43.7C41.8 50.8 38.4 58.6 29.8 60.6C26.4 61.4 23.8 59.5 22.8 57.6C29.5 55.2 33.4 49.4 37.5 39.8Z"
          fill="#256D7F"
        />
        <path
          d="M27.5 38L29.1 41.2L32.3 42.8L29.1 44.4L27.5 47.6L25.9 44.4L22.7 42.8L25.9 41.2L27.5 38Z"
          fill="#FFFFFF"
        />
        <path
          d="M52 43L53.1 45.2L55.3 46.3L53.1 47.4L52 49.6L50.9 47.4L48.7 46.3L50.9 45.2L52 43Z"
          fill="#FFFFFF"
        />
        <path
          d="M47 54.5L47.8 56.1L49.4 56.9L47.8 57.7L47 59.3L46.2 57.7L44.6 56.9L46.2 56.1L47 54.5Z"
          fill="#FFFFFF"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading text-[1.02rem] sm:text-[1.1rem] font-bold tracking-tight whitespace-nowrap ${textColor}`}
        >
          Properties <span className={theme === "dark" ? "text-primary-bright" : "text-primary"}>Maid Clean</span>
        </span>
        {showSince && (
          <span className={`text-[0.68rem] font-medium tracking-wider uppercase mt-0.5 ${subColor}`}>
            {SITE.foundedLabel} · London &amp; Home Counties
          </span>
        )}
      </span>
    </span>
  );
}

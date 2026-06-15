import type { CSSProperties, SVGProps } from "react";

export type FmIconName =
  | "home"
  | "grid"
  | "day"
  | "user"
  | "search"
  | "plus"
  | "minus"
  | "chevR"
  | "chevL"
  | "chevD"
  | "heart"
  | "x"
  | "clock"
  | "check"
  | "settings"
  | "arrowR"
  | "leaf"
  | "fruit"
  | "veg"
  | "greens"
  | "nuts"
  | "grain"
  | "dairy"
  | "protein"
  | "legume"
  | "drink"
  | "sauce";

const PATHS: Record<FmIconName, React.ReactNode> = {
  home: (
    <>
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6 10v9.5h12V10" />
      <path d="M10 19.5V14h4v5.5" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="2.2" />
      <rect x="13" y="4" width="7" height="7" rx="2.2" />
      <rect x="4" y="13" width="7" height="7" rx="2.2" />
      <rect x="13" y="13" width="7" height="7" rx="2.2" />
    </>
  ),
  day: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="3.5" />
      <path d="M4 9.5h16M8 3.5v3M16 3.5v3" />
      <path d="M8.5 14h2.5M8.5 17.5h7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.7" />
      <path d="M5.5 20c0-3.6 2.9-5.8 6.5-5.8s6.5 2.2 6.5 5.8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4-4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  chevR: <path d="m9 5 7 7-7 7" />,
  chevL: <path d="m15 5-7 7 7 7" />,
  chevD: <path d="m5 9 7 7 7-7" />,
  heart: (
    <path d="M12 20s-7-4.4-9.2-8.5C1.3 8.6 2.7 5.4 5.8 5.1 8 4.9 10.6 6.2 12 8.7c1.4-2.5 4-3.8 6.2-3.6 3.1.3 4.5 3.5 3 6.4C19 15.6 12 20 12 20Z" />
  ),
  x: <path d="M6 6l12 12M18 6 6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4.8v2.1M12 17.1v2.1M6.3 6.3l1.5 1.5M16.2 16.2l1.5 1.5M4.8 12h2.1M17.1 12h2.1M6.3 17.7l1.5-1.5M16.2 7.8l1.5-1.5" />
    </>
  ),
  arrowR: <path d="M4 12h15m-6-6 6 6-6 6" />,
  leaf: (
    <>
      <path d="M20 4C9 4 4 9 4 18c0 0 .2 2 2 2 9 0 14-5 14-16Z" />
      <path d="M8 16C11 12 14 10 18 8.5" />
    </>
  ),
  fruit: (
    <>
      <path d="M12 8c-1.6-1.7-4.2-2-6-.6C3.7 9.2 3.6 13 5.4 16c1.2 2 3 4 4.4 4 .9 0 1.4-.5 2.2-.5s1.3.5 2.2.5c1.4 0 3.2-2 4.4-4 1.8-3 1.7-6.8-.6-8.6-1.8-1.4-4.4-1.1-6 .6Z" />
      <path d="M12 8c.3-1.6 1.4-3 3-3.6" />
    </>
  ),
  veg: (
    <>
      <path d="M8.5 9.5c4-2 8 .5 10 4.5-3 4-7 5.5-10 3.5S4.5 11.5 8.5 9.5Z" />
      <path d="M8.5 9.5 6 5M9.5 8 13 5.5" />
    </>
  ),
  greens: (
    <>
      <path d="M12 21V9" />
      <path d="M12 13c-3 0-5-2-5-5 3 0 5 2 5 5ZM12 11c0-3 2-5 5-5 0 3-2 5-5 5Z" />
    </>
  ),
  nuts: (
    <>
      <path d="M12 4c4 2 6 5 6 8.5 0 3.6-2.7 6.5-6 6.5s-6-2.9-6-6.5C6 9 8 6 12 4Z" />
      <path d="M12 6.5c-2 2.5-2.5 6-2 9.5M12 6.5c2 2.5 2.5 6 2 9.5" />
    </>
  ),
  grain: (
    <>
      <path d="M12 21V8" />
      <path d="M12 8c0-2.5 1.7-4.5 4-4.5C16 6 14.3 8 12 8ZM12 8c0-2.5-1.7-4.5-4-4.5C8 6 9.7 8 12 8Z" />
      <path d="M12 14c0-2 1.4-3.5 3.3-3.5C15.3 12.5 13.9 14 12 14ZM12 14c0-2-1.4-3.5-3.3-3.5C8.7 12.5 10.1 14 12 14Z" />
    </>
  ),
  dairy: (
    <>
      <path d="M9 3h6M9.5 3v3L8 9.5V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V9.5L14.5 6V3" />
      <path d="M8 12h8" />
    </>
  ),
  protein: <ellipse cx="12" cy="13" rx="6" ry="8" />,
  legume: (
    <>
      <circle cx="9" cy="10" r="3" />
      <circle cx="14.5" cy="13" r="3" />
      <circle cx="10.5" cy="16.5" r="3" />
    </>
  ),
  drink: (
    <>
      <path d="M6 5h12l-1.2 13.4a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L6 5Z" />
      <path d="M6.6 10h10.8" />
    </>
  ),
  sauce: (
    <>
      <path d="M10 3h4v3l1 1.5V20a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V7.5L10 6V3Z" />
      <rect x="9.5" y="10.5" width="5" height="5" rx="1" />
    </>
  ),
};

export function FmIcon({
  name,
  size = 24,
  stroke = "currentColor",
  sw = 1.7,
  fill = "none",
  className,
  style,
}: {
  name: FmIconName;
  size?: number;
  stroke?: string;
  sw?: number;
  fill?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const shared: SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    className,
    style,
    "aria-hidden": true,
  };

  return (
    <svg {...shared}>
      <g
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {PATHS[name]}
      </g>
    </svg>
  );
}

/** Категории приложения → иконки из макета Foodmap */
export function categoryIconName(categoryId: string): FmIconName {
  const map: Record<string, FmIconName> = {
    fruits: "fruit",
    vegetables: "veg",
    grains: "grain",
    dairy: "dairy",
    protein: "protein",
    nuts_seeds: "nuts",
    legumes: "legume",
    drinks: "drink",
    condiments_spices: "sauce",
    sweets_snacks: "fruit",
  };
  return map[categoryId] ?? "grain";
}

export function CategoryIcon({
  categoryId,
  size = 25,
  stroke = "var(--fm-ink)",
  className,
}: {
  categoryId: string;
  size?: number;
  stroke?: string;
  className?: string;
}) {
  return (
    <FmIcon
      name={categoryIconName(categoryId)}
      size={size}
      stroke={stroke}
      sw={1.7}
      className={className}
    />
  );
}

export function FoodIcon({
  categoryId,
  size = 23,
  stroke = "var(--fm-ink-2)",
  className,
}: {
  categoryId: string;
  size?: number;
  stroke?: string;
  className?: string;
}) {
  return (
    <CategoryIcon
      categoryId={categoryId}
      size={size}
      stroke={stroke}
      className={className}
    />
  );
}

export const NAV_ICON: Record<string, FmIconName> = {
  home: "home",
  catalog: "grid",
  protocol: "day",
  profile: "user",
};

export const MEAL_ICON: Record<string, FmIconName> = {
  breakfast: "grain",
  lunch: "protein",
  dinner: "veg",
  snack: "fruit",
};

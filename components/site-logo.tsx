import { cn } from "@/lib/utils";

type SiteLogoProps = {
  /** 图标边长（px） */
  size?: number;
  className?: string;
};

/**
 * 站标：三层圆角画板叠放（界面层级）；顶栏字标为「秋刀鱼」等个人品牌名。
 * 描边随父级文案色（currentColor），点缀圆点用主题 primary。
 */
export function SiteLogo({ size = 28, className }: SiteLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={cn("shrink-0 text-inherit", className)}
      aria-hidden
    >
      <rect
        x="3.5"
        y="4.5"
        width="20"
        height="11"
        rx="2.75"
        className="stroke-current"
        strokeWidth="1.35"
        opacity={0.32}
      />
      <rect
        x="6"
        y="7.5"
        width="20"
        height="11"
        rx="2.75"
        className="stroke-current"
        strokeWidth="1.35"
        opacity={0.52}
      />
      <rect
        x="8.5"
        y="10.5"
        width="20"
        height="11"
        rx="2.75"
        className="stroke-current"
        strokeWidth="1.45"
      />
      <circle cx="25" cy="12.75" r="2.25" className="fill-primary" />
    </svg>
  );
}

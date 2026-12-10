export type AuthFooterLink = {
  href: string;
  labelKey: string;
};

export const AUTH_FOOTER_LINKS: AuthFooterLink[] = [
  { href: "/help", labelKey: "help" },
  { href: "/terms", labelKey: "terms" },
  { href: "/privacy", labelKey: "privacy" },
];

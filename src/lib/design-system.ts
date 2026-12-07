/**
 * Design System - Modern UI Tokens
 * Centralized design tokens for consistent styling across the application
 */

export const designTokens = {
  colors: {
    primary: "var(--color-primary)",
    "primary-hover": "var(--color-primary-hover)",
    "primary-light": "var(--color-primary-light)",
    surface: "var(--surface)",
    background: "var(--background)",
    ink: "var(--color-ink)",
    muted: "var(--color-muted)",
    border: "var(--color-border)",
    dark: "var(--color-dark)",
    success: "var(--color-success)",
    warning: "var(--color-warning)",
    error: "var(--color-error)",
    info: "var(--color-info)",
  },
  spacing: { 0: "0", 1: "0.25rem", 2: "0.5rem", 3: "0.75rem", 4: "1rem", 5: "1.25rem", 6: "1.5rem", 8: "2rem", 10: "2.5rem", 12: "3rem", 16: "4rem", 20: "5rem", 24: "6rem" },
  typography: {
    fontFamilies: { sans: "var(--font-sans, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)", mono: "var(--font-mono, ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace)" },
    fontSizes: { xs: "0.75rem", sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem", "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem", "5xl": "3rem", "6xl": "3.75rem" },
    fontWeights: { normal: "400", medium: "500", semibold: "600", bold: "700" },
    lineHeights: { tight: "1.1", snug: "1.375", normal: "1.5", relaxed: "1.625", loose: "2" },
  },
  borderRadius: { none: "0", sm: "0.25rem", md: "0.375rem", lg: "0.5rem", xl: "0.75rem", "2xl": "1rem", "3xl": "1.5rem", full: "9999px" },
  shadows: { sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)", md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)", lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)", xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)", "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)", inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)", glow: "0 0 20px var(--color-primary, #3b82f6)" },
  transitions: { fast: "150ms ease", normal: "200ms ease", slow: "300ms ease", bounce: "300ms cubic-bezier(0.68, -0.55, 0.265, 1.55)" },
  breakpoints: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
  zIndex: { hide: -1, base: 0, dropdown: 1000, sticky: 1100, modal: 1200, popover: 1300, tooltip: 1400, toast: 1500 },
  containers: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1400px", full: "100%" },
} as const;

export type DesignTokens = typeof designTokens;

export const cn = (...classes: (string | boolean | undefined | null)[]): string => classes.filter(Boolean).join(" ");
export const cssVar = (name: string) => `var(${name})`;

export const animations = {
  keyframes: {
    fadeIn: "@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }",
    slideUp: "@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }",
    slideDown: "@keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }",
    slideInRight: "@keyframes slideInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }",
    slideInLeft: "@keyframes slideInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }",
    scaleIn: "@keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }",
    shimmer: "@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }",
    spin: "@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }",
    float: "@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }",
    glow: "@keyframes glow { 0%, 100% { box-shadow: 0 0 20px var(--color-primary, #3b82f6); } 50% { box-shadow: 0 0 40px var(--color-primary, #3b82f6), 0 0 60px var(--color-primary, #3b82f6); } }",
  },
  classes: { fadeIn: "animate-fade-in", slideUp: "animate-slide-up", slideDown: "animate-slide-down", slideInRight: "animate-slide-in-right", slideInLeft: "animate-slide-in-left", scaleIn: "animate-scale-in", shimmer: "animate-shimmer", spin: "animate-spin", float: "animate-float", glow: "animate-glow" },
  stagger: { 0: "0ms", 1: "50ms", 2: "100ms", 3: "150ms", 4: "200ms", 5: "250ms", 6: "300ms", 7: "350ms", 8: "400ms", 9: "450ms", 10: "500ms" },
} as const;

export const variants = {
  button: {
    primary: "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none",
    secondary: "inline-flex items-center justify-center gap-2 rounded-xl bg-surface px-6 py-3 font-semibold text-ink border border-border/30 transition-all duration-200 hover:bg-primary/5 hover:border-primary/30 hover:text-primary active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none",
    outline: "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary px-6 py-3 font-semibold text-primary transition-all duration-200 hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
    ghost: "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-muted transition-all duration-200 hover:text-ink hover:bg-primary/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
    danger: "inline-flex items-center justify-center gap-2 rounded-xl bg-error px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-error/90 hover:shadow-lg hover:shadow-error/30 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
    link: "inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover hover:underline",
  },
  card: {
    default: "rounded-2xl border border-border/20 bg-surface transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1",
    elevated: "rounded-2xl bg-surface shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1",
    interactive: "rounded-2xl border border-border/20 bg-surface transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer",
    glass: "rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:shadow-2xl hover:shadow-primary/10",
  },
  input: {
    default: "w-full rounded-xl border border-border/40 bg-transparent px-4 py-3 text-sm text-ink placeholder:text-muted/60 outline-none transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-white/50 disabled:opacity-50 disabled:cursor-not-allowed",
    error: "w-full rounded-xl border border-error/50 bg-error/5 px-4 py-3 text-sm text-ink placeholder:text-muted/60 outline-none transition-all duration-200 focus:border-error focus:ring-2 focus:ring-error/20",
    success: "w-full rounded-xl border border-success/50 bg-success/5 px-4 py-3 text-sm text-ink placeholder:text-muted/60 outline-none transition-all duration-200 focus:border-success focus:ring-2 focus:ring-success/20",
  },
  badge: { default: "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[0.625rem] font-semibold uppercase tracking-wider", primary: "bg-primary/10 text-primary", success: "bg-success/10 text-success", warning: "bg-warning/10 text-warning", error: "bg-error/10 text-error", info: "bg-info/10 text-info", outline: "border border-border/30 text-muted" },
  section: { default: "mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:py-24", compact: "mx-auto max-w-7xl px-5 py-10 sm:py-14", hero: "mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:py-32" },
  container: { default: "mx-auto max-w-7xl px-5", narrow: "mx-auto max-w-3xl px-5", wide: "mx-auto max-w-[1400px] px-5", full: "w-full px-5" },
} as const;

export const motion = {
  pageTransition: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, transition: { duration: 0.3, ease: [0.68, -0.55, 0.265, 1.55] } },
  staggerContainer: { animate: { transition: { staggerChildren: 0.1 } } },
  fadeInUp: { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: [0.68, -0.55, 0.265, 1.55] } },
  fadeIn: { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } },
  scaleIn: { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.3, ease: [0.68, -0.55, 0.265, 1.55] } },
  slideInRight: { initial: { opacity: 0, x: 30 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.4, ease: [0.68, -0.55, 0.265, 1.55] } },
  slideInLeft: { initial: { opacity: 0, x: -30 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.4, ease: [0.68, -0.55, 0.265, 1.55] } },
} as const;

export const responsive = {
  hide: { mobile: "hidden sm:block", tablet: "hidden md:block", desktop: "hidden lg:block" },
  show: { mobile: "block sm:hidden", tablet: "hidden md:block lg:hidden", desktop: "hidden lg:block" },
  grid: { autoFit: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", autoFitCards: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3", categories: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4", dashboard: "grid gap-5 lg:grid-cols-2 xl:grid-cols-3", stats: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4" },
  flex: { center: "flex items-center justify-center", between: "flex items-center justify-between", start: "flex items-center justify-start", end: "flex items-center justify-end", col: "flex flex-col", colCenter: "flex flex-col items-center justify-center" },
} as const;

export type Animations = typeof animations;
export type Variants = typeof variants;
export type Motion = typeof motion;
export type Responsive = typeof responsive;

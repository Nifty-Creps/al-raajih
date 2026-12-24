import { createContext, useContext } from "react";
import { Platform, useWindowDimensions } from "react-native";

/** Widest the app column gets on tablets and desktop browsers (portal pages); phones use the full width. */
export const APP_MAX_WIDTH = 820;
/** Widest the public site's content gets; its colour bands still run edge to edge. */
export const SITE_MAX_WIDTH = 1200;
/** From this width the public site gets a top navigation bar instead of the tab bar. */
export const SITE_NAV_MIN = 1024;

const PUBLIC = /^\/(courses|roadmap|contact|download|course\/[^/]+)?\/?$/;

/** Public pages a signed-out visitor sees full width on large screens. */
export function isPublicSitePath(pathname: string) {
  return PUBLIC.test(pathname);
}

type Frame = {
  /** The app sits in a centred APP_MAX_WIDTH column. */
  framed: boolean;
  /** Full-width public site with a top nav (web, signed out, wide screen). */
  siteNav: boolean;
  /** Signed-out public pages below the top-nav width: a menu button and side panel instead of the tab bar. */
  sideMenu: boolean;
};

export const FrameContext = createContext<Frame>({ framed: false, siteNav: false, sideMenu: false });

export function useFrame() {
  return useContext(FrameContext);
}

export function computeFrame(width: number, pathname: string, signedIn: boolean): Frame {
  const authPage = pathname.startsWith("/auth");
  const site = !signedIn && isPublicSitePath(pathname);
  return {
    framed: width > APP_MAX_WIDTH + 40 && !authPage && !site,
    siteNav: Platform.OS === "web" && site && width >= SITE_NAV_MIN,
    sideMenu: site && !(Platform.OS === "web" && width >= SITE_NAV_MIN),
  };
}

/** Width available to page content, and the extra side gutter that centres it. */
export function useContentWidth() {
  const { width } = useWindowDimensions();
  const { framed } = useFrame();
  const container = framed ? Math.min(width, APP_MAX_WIDTH) : width;
  const content = framed ? container : Math.min(width, SITE_MAX_WIDTH);
  return { container, content, gutter: Math.max(0, (container - content) / 2) };
}

/** Side padding that keeps a text-led section in a centred column of at most `max` on wide screens. */
export function readablePad(pageWidth: number, max: number, base: number) {
  return Math.max(base, (pageWidth - max) / 2);
}

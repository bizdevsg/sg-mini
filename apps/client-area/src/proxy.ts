import { NextResponse, type NextRequest } from "next/server";

const DEFAULT_LOCALE = "id";
const SUPPORTED_LOCALES = new Set(["id", "en"]);
const RESERVED_SEGMENTS = new Set(["api"]);
const CLIENT_AREA_SEGMENT = "client-area";
const WEBVIEW_SEGMENT = "webview";
const WEBVIEW_LOGIN_PATH = "/api/client-area/webview-login";
const WEBVIEW_CODE_PATTERN = /^[a-f0-9]{64}$/i;
const websiteBaseUrl = (
  process.env.NEXT_PUBLIC_WEBSITE_URL?.trim() ||
  "https://mini.sg-berjangka.com"
).replace(/\/+$/, "");

function hasFileExtension(pathname: string) {
  return /\.[^/]+$/.test(pathname);
}

function resolveLocalizedPathname(pathname: string) {
  if (pathname === "/") {
    return `/${DEFAULT_LOCALE}`;
  }

  return `/${DEFAULT_LOCALE}${pathname}`;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  if (!firstSegment) {
    return NextResponse.next();
  }

  if (SUPPORTED_LOCALES.has(firstSegment)) {
    const isLocaleRoot = segments.length === 1;
    const isClientAreaRoute = segments[1] === CLIENT_AREA_SEGMENT;

    // WebView login from the mobile app. The app opens
    // `/{locale}/webview?token=<64 hex>` (agreed with the app team); the same
    // code is also accepted as `?code=` or on any Client Area page. The exchange
    // must happen once, server-side, so hand it to the route handler instead of
    // letting a page (or a Strict Mode effect) spend the code.
    const isWebviewRoute =
      segments[1] === WEBVIEW_SEGMENT && segments.length === 2;
    const webviewCode =
      request.nextUrl.searchParams.get("token") ??
      request.nextUrl.searchParams.get("code");
    const hasWebviewCode = Boolean(
      webviewCode && WEBVIEW_CODE_PATTERN.test(webviewCode),
    );

    if ((isWebviewRoute || isClientAreaRoute) && hasWebviewCode && webviewCode) {
      const exchangeUrl = request.nextUrl.clone();
      exchangeUrl.pathname = WEBVIEW_LOGIN_PATH;
      exchangeUrl.search = "";
      exchangeUrl.searchParams.set("code", webviewCode);
      exchangeUrl.searchParams.set("locale", firstSegment);

      if (isClientAreaRoute) {
        exchangeUrl.searchParams.set("next", pathname);
      }

      return NextResponse.redirect(exchangeUrl);
    }

    // /webview without a usable code: nothing to exchange, show the normal login.
    if (isWebviewRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = `/${firstSegment}/${CLIENT_AREA_SEGMENT}/login`;
      loginUrl.search = "";

      return NextResponse.redirect(loginUrl);
    }

    if (isLocaleRoot || isClientAreaRoute) {
      return NextResponse.next();
    }

    const websiteUrl = new URL(`${pathname}${request.nextUrl.search}`, websiteBaseUrl);
    return NextResponse.redirect(websiteUrl);
  }

  if (
    RESERVED_SEGMENTS.has(firstSegment) ||
    pathname.startsWith("/_next/") ||
    hasFileExtension(pathname)
  ) {
    return NextResponse.next();
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = resolveLocalizedPathname(pathname);

  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};

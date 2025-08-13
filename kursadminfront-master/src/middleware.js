import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value;

  const url = request.nextUrl.clone();

  // İcazə tələb edən səhifələr
  const adminPages = ['/admin'];
  const superAdminPages = ['/superadmin'];

  // Əgər token yoxdursa, bütün bu səhifələrə getmək olmaz
  if (!token) {
    if (adminPages.some(path => url.pathname.startsWith(path)) || superAdminPages.some(path => url.pathname.startsWith(path))) {
      url.pathname = '/'; // login səhifəsi
      return NextResponse.redirect(url);
    }
  } else {
    // Token varsa, amma rol uyğun deyilsə
    if (adminPages.some(path => url.pathname.startsWith(path)) && role !== 'admin') {
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
    if (superAdminPages.some(path => url.pathname.startsWith(path)) && role !== 'superadmin') {
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

// middleware yalnız aşağıdakı qovluqlara tətbiq olunsun deyə
export const config = {
  matcher: ['/admin/:path*', '/superadmin/:path*'],
};

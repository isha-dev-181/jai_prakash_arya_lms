const setTokensCookies = (res, accessToken, refreshToken, accessTokenExp, refreshTokenExp) => {
  // Dynamically set secure and sameSite flags for cross-domain environments
  const isSecure = process.env.NODE_ENV === 'production' || res.req?.secure || res.req?.headers['x-forwarded-proto'] === 'https' || res.req?.protocol === 'https';
  const sameSiteConfig = isSecure ? 'none' : 'lax';

  // 1 day default for access token, 7 days for refresh token
  const now = Date.now();
  let accessMaxAge = 24 * 60 * 60 * 1000;
  if (accessTokenExp) {
    const expMs = typeof accessTokenExp === 'number' ? (accessTokenExp > 10000000000 ? accessTokenExp : accessTokenExp * 1000) : now + accessMaxAge;
    accessMaxAge = Math.max(expMs - now, 60 * 1000);
  }

  let refreshMaxAge = 7 * 24 * 60 * 60 * 1000;
  if (refreshTokenExp) {
    const expMs = typeof refreshTokenExp === 'number' ? (refreshTokenExp > 10000000000 ? refreshTokenExp : refreshTokenExp * 1000) : now + refreshMaxAge;
    refreshMaxAge = Math.max(expMs - now, 60 * 1000);
  }

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: sameSiteConfig,
    maxAge: accessMaxAge,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: sameSiteConfig,
    maxAge: refreshMaxAge,
  });

  res.cookie("is_auth", true, {
    httpOnly: false,
    secure: isSecure,
    sameSite: sameSiteConfig,
    maxAge: refreshMaxAge,
  });
};

const clearTokensCookies = (res) => {
  const isSecure = process.env.NODE_ENV === 'production' || res.req?.secure || res.req?.headers['x-forwarded-proto'] === 'https' || res.req?.protocol === 'https';
  const sameSiteConfig = isSecure ? 'none' : 'lax';

  const cookieOptions = {
    httpOnly: true,
    secure: isSecure,
    sameSite: sameSiteConfig,
  };

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  res.clearCookie("is_auth", { ...cookieOptions, httpOnly: false });
};

export { setTokensCookies, clearTokensCookies };
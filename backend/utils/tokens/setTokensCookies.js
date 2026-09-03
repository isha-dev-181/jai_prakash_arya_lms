const setTokensCookies = (res, accessToken, refreshToken) => {
  // Dynamically set secure and sameSite flags for cross-domain environments
  const isSecure = process.env.NODE_ENV === 'production' || res.req?.secure || res.req?.headers['x-forwarded-proto'] === 'https' || res.req?.protocol === 'https';
  const sameSiteConfig = isSecure ? 'none' : 'lax';

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: sameSiteConfig,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: sameSiteConfig,
  });

  res.cookie("is_auth", true, {
    httpOnly: false,
    secure: isSecure,
    sameSite: sameSiteConfig,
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
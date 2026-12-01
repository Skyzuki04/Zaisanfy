export function cld(url: string, width?: number): string {
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) return url;
  const t = ["f_webp", "q_auto", width ? `w_${width}` : null, width ? "c_limit" : null].filter(Boolean).join(",");
  const [base, rest] = url.split(marker);
  if (/^[a-z]_[^/]*\//.test(rest) && !/^v\d+\//.test(rest)) return url;
  return `${base}${marker}${t}/${rest}`;
}

// ZAI-26: anchos disponibles para que el navegador elija según la pantalla (celular baja una foto más chica)
export const RESPONSIVE_WIDTHS = [480, 640, 960, 1280, 1600];

export function cldSrcSet(url: string, widths: number[] = RESPONSIVE_WIDTHS): string | undefined {
  if (cld(url, widths[0]) === url) return undefined;
  return widths.map((w) => `${cld(url, w)} ${w}w`).join(", ");
}

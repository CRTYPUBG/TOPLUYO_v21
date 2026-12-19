/*
Returns current requests IP address.
*/
func Func_User_IP_Address(r *http.Request) string {
  headers := []string{
    "CF-Connecting-IP",     // Cloudflare
    "X-Forwarded-For",      // Standard proxies
    "X-Real-IP",            // Nginx
  }

  for _, h := range headers {
    ips := r.Header.Get(h)
    if ips != "" {
      ip := strings.Split(ips, ",")[0]
      return strings.TrimSpace(ip)
    }
  }

  ip, _, err := net.SplitHostPort(r.RemoteAddr)
  if err != nil {
    return r.RemoteAddr // as last resort
  }
  return ip
}

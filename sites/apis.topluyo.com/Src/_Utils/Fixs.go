/*
*/
func FixIntList(s string) string {
  var out []byte
  var num int
  inNum := false
  for i := 0; i < len(s); i++ {
    c := s[i]
    if c == ' ' || c == '\t' || c == '\n' {
      continue
    }
    if c >= '0' && c <= '9' {
      num = num*10 + int(c-'0')
      inNum = true
      continue
    }
    if c == ',' {
      if inNum {
        if len(out) > 0 {
          out = append(out, ',')
        }
        out = strconv.AppendInt(out, int64(num), 10)
        num = 0
        inNum = false
      }
    }
  }

  if inNum {
    if len(out) > 0 {
      out = append(out, ',')
    }
    out = strconv.AppendInt(out, int64(num), 10)
  }

  return string(out)
}

func FixIntListSlow(s string) string {
  parts := strings.Split(s, ",")
  out := make([]string, 0, len(parts))
  for _, p := range parts {
    p = strings.TrimSpace(p)
    if p == "" {
      continue
    }
    n, err := strconv.Atoi(p)
    if err != nil {
      continue
    }
    out = append(out, strconv.Itoa(n))
  }
  return strings.Join(out, ",")
}


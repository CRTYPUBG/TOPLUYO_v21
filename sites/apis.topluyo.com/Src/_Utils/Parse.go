/*

*/
func Int(v *TopluyoParameters, key string, def ...int) int {
  if !v.Exists(key) {
		if len(def) > 0 {
			return def[0]
		}
		return 0
	}
	return v.GetInt(key)
}

func Float(v *TopluyoParameters, key string, def ...float64) float64 {
	if !v.Exists(key) {
		if len(def) > 0 {
			return def[0]
		}
		return 0.0 // Varsayılan genel default
	}
	return v.GetFloat64(key)
}


func String(v *TopluyoParameters, key string, def ...string) string {
	if !v.Exists(key) {
		if len(def) > 0 {
			return def[0]
		}
		return "" // Varsayılan genel default (boş string)
	}

	// fastjson'dan ham string byte'larını alıp metne çeviriyoruz
	str := string(v.GetStringBytes(key))

	// İstediğiniz temizleme/düzenleme adımları
	str = htmlReplacer.Replace(str)
	str = TrimInvisible(str)
	str = strings.TrimSpace(str)

	return str
}

func IntegerToString(number int) string{
  return strconv.Itoa(number)
}

func ToString(number int) string{
  return strconv.Itoa(number)
}


func StringToInt(number string) int {
	intNumber, err := strconv.Atoi(number)
	if err != nil {
		return 0
	}
	return intNumber
}

func ToInt(number string) int {
	return StringToInt(number)
}

func SplitInt(s string) []int {
  if s == "" {
    return []int{}
  }

  parts := strings.Split(s, ",")
  var result []int
  for _, part := range parts {
    trimmed := strings.TrimSpace(part)
    if trimmed == "" {
      continue
    }
    if num, err := strconv.Atoi(trimmed); err == nil {
      result = append(result, num)
    }
  }
  return result
}


func JoinInt(numbers []int) string {
	if len(numbers) == 0 {
		return ""
	}

	var b strings.Builder
	for i, num := range numbers {
		if i > 0 {
			b.WriteByte(',')
		}
		b.WriteString(strconv.Itoa(num))
	}
	return b.String()
}

func RemoveInt(slice []int, target int) []int {
  n := 0
  for _, v := range slice {
    if v != target {
      slice[n] = v
      n++
    }
  }
  return slice[:n]
}












// List of invisible/whitespace runes (add more as needed)
var invisibleRunes = map[rune]bool{
	'\u0020': true, // Space
	'\u00A0': true, // No-Break Space
	'\u2000': true, '\u2001': true, '\u2002': true, '\u2003': true,
	'\u2004': true, '\u2005': true, '\u2006': true, '\u2007': true,
	'\u2008': true, '\u2009': true, '\u200A': true, '\u2028': true,
	'\u202F': true, '\u205F': true, '\u3000': true,
	'\u0009': true, '\u000A': true, '\u000C': true, '\u001C': true,
	'\u200B': true, '\u200C': true, '\u200D': true, '\u200E': true,
	'\u200F': true, '\u202A': true, '\u202B': true, '\u202C': true,
	'\u202D': true, '\u202E': true, '\u2060': true, '\u2061': true,
	'\u2062': true, '\u2063': true, '\u2064': true, '\u2066': true,
	'\u2067': true, '\u2068': true, '\u2069': true, '\u206A': true,
	'\u206B': true, '\u206C': true, '\u206D': true, '\u206E': true,
	'\u206F': true, '\u2800': true, '\u3164': true, '\uFE00': true,
	'\uFE01': true, '\uFE02': true, '\uFE03': true, '\uFE04': true,
	'\uFE05': true, '\uFE06': true, '\uFE07': true, '\uFE08': true,
	'\uFE09': true, '\uFE0A': true, '\uFE0B': true, '\uFE0C': true,
	'\uFE0D': true, '\uFE0E': true, '\uFE0F': true, '\uFEFF': true,
	'\uFFA0': true, '\uFFFC': true, '\u115F': true, '\u1160': true,
	'\u17B4': true, '\u17B5': true, '\u180B': true, '\u180C': true,
	'\u180D': true, '\u180E': true, '\u034F': true, '\u061C': true,
	'\u00AD':     true, // Soft Hyphen
  '\U000E0001': true, // Language Tag
  '\U000E0020': true, // TAG SPACE
  '\U000E0021': true, // TAG EXCLAMATION MARK
}

// TrimInvisible removes invisible characters from both ends
func TrimInvisible(s string) string {
	// Trim from start
	start := 0
	for start < len(s) {
		r, size := utf8.DecodeRuneInString(s[start:])
		if !invisibleRunes[r] && !unicode.Is(unicode.Pattern_White_Space, r) {
			break
		}
		start += size
	}

	// Trim from end
	end := len(s)
	for end > start {
		r, size := utf8.DecodeLastRuneInString(s[:end])
		if !invisibleRunes[r] && !unicode.Is(unicode.Pattern_White_Space, r) {
			break
		}
		end -= size
	}

	return s[start:end]
}




func Wordify(s string) string {
	b := make([]byte, 0, len(s))

	for i := 0; i < len(s); i++ {
		c := s[i]

		// A-Z -> a-z
		if c >= 'A' && c <= 'Z' {
			c += 'a' - 'A'
		}

		// keep only a-z
		if c >= 'a' && c <= 'z' {
			b = append(b, c)
		}
	}

	return string(b)
}
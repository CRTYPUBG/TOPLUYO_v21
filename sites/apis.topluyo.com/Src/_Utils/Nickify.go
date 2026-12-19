/*
*/
func Nickify(s string) string {

	s = strings.TrimSpace(s)
	// Lowercase
	s = strings.ToLower(s)

	// Replace spaces with underscores
	s = strings.ReplaceAll(s, " ", "_")

	// Remove all characters not a-z, 0-9, underscore or dash
	reg := regexp.MustCompile(`[^a-z0-9_-]+`)
	s = reg.ReplaceAllString(s, "")

	// Collapse multiple underscores
	regUnderscore := regexp.MustCompile(`_+`)
	s = regUnderscore.ReplaceAllString(s, "_")

	// Trim underscores/dashes from start and end
	s = strings.Trim(s, "_-")

	return s
}





func Slugify(s string) string {
	// Custom character mapping
	charMap := map[rune]string{
		'İ': "I", 'ı': "i", 'Ş': "S", 'ş': "s", 'Ç': "C", 'ç': "c",
		'Ö': "O", 'ö': "o", 'Ü': "U", 'ü': "u", 'Ğ': "G", 'ğ': "g",
		'ß': "ss", 'Æ': "AE", 'æ': "ae", 'Œ': "OE", 'œ': "oe",
		'Þ': "th", 'þ': "th", 'Ł': "L", 'ł': "l",
	}

	// Step 1: apply charMap
	var mapped strings.Builder
	for _, r := range s {
		if val, ok := charMap[r]; ok {
			mapped.WriteString(val)
		} else {
			mapped.WriteRune(r)
		}
	}
	s = mapped.String()

	// Step 2: normalize (NFD) and remove diacritics
	t := norm.NFD.String(s)
	var b strings.Builder
	for _, r := range t {
		if unicode.Is(unicode.Mn, r) {
			// skip diacritic
			continue
		}
		b.WriteRune(r)
	}
	s = b.String()

	// Step 3: lowercase
	s = strings.ToLower(s)

	// Step 4: replace non-alnum with '-'
	reNonAlnum := regexp.MustCompile(`[^a-z0-9]+`)
	s = reNonAlnum.ReplaceAllString(s, "-")

	// Step 5: trim '-'
	s = strings.Trim(s, "-")

	return s
}
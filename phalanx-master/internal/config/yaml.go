package config

import (
	"fmt"
	"strconv"
	"strings"
)

// parseYAML, phalanxd yapilandirmasi icin yeterli olan YAML alt kumesini cozer:
// ici ice map'ler, blok ve satir ici listeler, tirnakli/tirnaksiz skalerler.
func parseYAML(data []byte) (map[string]any, error) {
	lines := []yamlLine{}
	for i, raw := range strings.Split(strings.ReplaceAll(string(data), "\r\n", "\n"), "\n") {
		line := stripComment(raw)
		if strings.TrimSpace(line) == "" || strings.TrimSpace(line) == "---" {
			continue
		}
		indent := len(line) - len(strings.TrimLeft(line, " "))
		if strings.Contains(line[:indent], "\t") {
			return nil, fmt.Errorf("satir %d: girinti icin tab kullanilamaz", i+1)
		}
		lines = append(lines, yamlLine{indent: indent, text: strings.TrimSpace(line), number: i + 1})
	}
	p := &yamlParser{lines: lines}
	value, err := p.parseBlock(0)
	if err != nil {
		return nil, err
	}
	if p.pos < len(p.lines) {
		return nil, fmt.Errorf("satir %d: beklenmeyen icerik: %q", p.lines[p.pos].number, p.lines[p.pos].text)
	}
	if value == nil {
		return map[string]any{}, nil
	}
	m, ok := value.(map[string]any)
	if !ok {
		return nil, fmt.Errorf("kok eleman bir map olmali")
	}
	return m, nil
}

type yamlLine struct {
	indent int
	text   string
	number int
}

type yamlParser struct {
	lines []yamlLine
	pos   int
}

func (p *yamlParser) peek() *yamlLine {
	if p.pos >= len(p.lines) {
		return nil
	}
	return &p.lines[p.pos]
}

func (p *yamlParser) parseBlock(indent int) (any, error) {
	line := p.peek()
	if line == nil || line.indent < indent {
		return nil, nil
	}
	if strings.HasPrefix(line.text, "- ") || line.text == "-" {
		return p.parseList(line.indent)
	}
	return p.parseMap(line.indent)
}

func (p *yamlParser) parseMap(indent int) (any, error) {
	result := map[string]any{}
	for {
		line := p.peek()
		if line == nil || line.indent < indent {
			return result, nil
		}
		if line.indent > indent {
			return nil, fmt.Errorf("satir %d: beklenmeyen girinti", line.number)
		}
		if strings.HasPrefix(line.text, "- ") || line.text == "-" {
			return result, nil
		}
		key, rest, ok := splitKey(line.text)
		if !ok {
			return nil, fmt.Errorf("satir %d: 'anahtar: deger' bekleniyordu: %q", line.number, line.text)
		}
		p.pos++
		if rest == "" {
			next := p.peek()
			if next != nil && next.indent > indent {
				value, err := p.parseBlock(next.indent)
				if err != nil {
					return nil, err
				}
				result[key] = value
			} else {
				result[key] = nil
			}
			continue
		}
		value, err := parseScalar(rest)
		if err != nil {
			return nil, fmt.Errorf("satir %d: %v", line.number, err)
		}
		result[key] = value
	}
}

func (p *yamlParser) parseList(indent int) (any, error) {
	result := []any{}
	for {
		line := p.peek()
		if line == nil || line.indent < indent {
			return result, nil
		}
		if line.indent > indent {
			return nil, fmt.Errorf("satir %d: beklenmeyen girinti", line.number)
		}
		if !strings.HasPrefix(line.text, "- ") && line.text != "-" {
			return result, nil
		}
		rest := strings.TrimSpace(strings.TrimPrefix(line.text, "-"))
		p.pos++
		if rest == "" {
			next := p.peek()
			if next != nil && next.indent > indent {
				value, err := p.parseBlock(next.indent)
				if err != nil {
					return nil, err
				}
				result = append(result, value)
			} else {
				result = append(result, nil)
			}
			continue
		}
		// "- anahtar: deger" formu: liste elemani bir map'tir.
		if key, valueText, ok := splitKey(rest); ok {
			item := map[string]any{}
			if valueText == "" {
				next := p.peek()
				if next != nil && next.indent > indent {
					value, err := p.parseBlock(next.indent)
					if err != nil {
						return nil, err
					}
					item[key] = value
				} else {
					item[key] = nil
				}
			} else {
				value, err := parseScalar(valueText)
				if err != nil {
					return nil, fmt.Errorf("satir %d: %v", line.number, err)
				}
				item[key] = value
			}
			// Ayni map'e ait devam satirlari
			for {
				next := p.peek()
				if next == nil || next.indent <= indent {
					break
				}
				sub, err := p.parseMap(next.indent)
				if err != nil {
					return nil, err
				}
				subMap, ok := sub.(map[string]any)
				if !ok {
					break
				}
				for k, v := range subMap {
					item[k] = v
				}
				break
			}
			result = append(result, item)
			continue
		}
		value, err := parseScalar(rest)
		if err != nil {
			return nil, fmt.Errorf("satir %d: %v", line.number, err)
		}
		result = append(result, value)
	}
}

func splitKey(text string) (key, rest string, ok bool) {
	idx := -1
	inSingle, inDouble := false, false
	for i, r := range text {
		switch r {
		case '\'':
			if !inDouble {
				inSingle = !inSingle
			}
		case '"':
			if !inSingle {
				inDouble = !inDouble
			}
		case ':':
			if !inSingle && !inDouble {
				idx = i
			}
		}
		if idx >= 0 {
			break
		}
	}
	if idx < 0 {
		return "", "", false
	}
	return strings.TrimSpace(text[:idx]), strings.TrimSpace(text[idx+1:]), true
}

func parseScalar(text string) (any, error) {
	text = strings.TrimSpace(text)
	if text == "" {
		return nil, nil
	}
	if strings.HasPrefix(text, "[") {
		if !strings.HasSuffix(text, "]") {
			return nil, fmt.Errorf("kapanmamis satir ici liste: %q", text)
		}
		inner := strings.TrimSpace(text[1 : len(text)-1])
		if inner == "" {
			return []any{}, nil
		}
		parts := splitInline(inner)
		list := make([]any, 0, len(parts))
		for _, part := range parts {
			v, err := parseScalar(part)
			if err != nil {
				return nil, err
			}
			list = append(list, v)
		}
		return list, nil
	}
	if strings.HasPrefix(text, "{") {
		if !strings.HasSuffix(text, "}") {
			return nil, fmt.Errorf("kapanmamis satir ici map: %q", text)
		}
		inner := strings.TrimSpace(text[1 : len(text)-1])
		m := map[string]any{}
		if inner == "" {
			return m, nil
		}
		for _, part := range splitInline(inner) {
			key, valueText, ok := splitKey(part)
			if !ok {
				return nil, fmt.Errorf("gecersiz map elemani: %q", part)
			}
			v, err := parseScalar(valueText)
			if err != nil {
				return nil, err
			}
			m[key] = v
		}
		return m, nil
	}
	if len(text) >= 2 && text[0] == '"' && text[len(text)-1] == '"' {
		unquoted, err := strconv.Unquote(text)
		if err != nil {
			return nil, err
		}
		return unquoted, nil
	}
	if len(text) >= 2 && text[0] == '\'' && text[len(text)-1] == '\'' {
		return strings.ReplaceAll(text[1:len(text)-1], "''", "'"), nil
	}
	switch strings.ToLower(text) {
	case "true":
		return true, nil
	case "false":
		return false, nil
	case "null", "~":
		return nil, nil
	}
	if i, err := strconv.ParseInt(text, 10, 64); err == nil {
		return i, nil
	}
	if f, err := strconv.ParseFloat(text, 64); err == nil {
		return f, nil
	}
	return text, nil
}

func splitInline(text string) []string {
	parts := []string{}
	var current strings.Builder
	inSingle, inDouble := false, false
	depth := 0
	for _, r := range text {
		switch r {
		case '\'':
			if !inDouble {
				inSingle = !inSingle
			}
		case '"':
			if !inSingle {
				inDouble = !inDouble
			}
		case '[', '{':
			if !inSingle && !inDouble {
				depth++
			}
		case ']', '}':
			if !inSingle && !inDouble {
				depth--
			}
		case ',':
			if !inSingle && !inDouble && depth == 0 {
				parts = append(parts, strings.TrimSpace(current.String()))
				current.Reset()
				continue
			}
		}
		current.WriteRune(r)
	}
	if strings.TrimSpace(current.String()) != "" {
		parts = append(parts, strings.TrimSpace(current.String()))
	}
	return parts
}

func stripComment(line string) string {
	inSingle, inDouble := false, false
	for i, r := range line {
		switch r {
		case '\'':
			if !inDouble {
				inSingle = !inSingle
			}
		case '"':
			if !inSingle {
				inDouble = !inDouble
			}
		case '#':
			if !inSingle && !inDouble {
				return line[:i]
			}
		}
	}
	return line
}

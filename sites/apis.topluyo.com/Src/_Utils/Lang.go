/*
*/
func Lang(code string,lang string,parameters []string) string{

  if(lang=="az"){
    if(code=="$0 mentioned you in $1"){ return parameters[1]+" serverinə yeni üzv" }
    if(code=="new user in $1"){ return parameters[1]+" +" }
    return "Yeni Bildiriş"
  }else{
    if(code=="$0 mentioned you in $1"){ return parameters[0] + " #"+parameters[1]+" kanalında senden bahsetti" }
    if(code=="new user in $1"){ return parameters[1]+" sunucusuna yeni üye" }
    return "Yeni Bildirim"
  }
  
}






func ParseParameters(input string) []string {
	if len(input) < 2 {
		return nil
	}
	b := []byte(input[1 : len(input)-1])
	var result []string
	var current []byte
	inQuotes := false
	escapeNext := false
	for _, c := range b {
		if escapeNext {
			switch c {
			case '"', '\\', '/':
				current = append(current, c)
			case 'b':
				current = append(current, '\b')
			case 'f':
				current = append(current, '\f')
			case 'n':
				current = append(current, '\n')
			case 'r':
				current = append(current, '\r')
			case 't':
				current = append(current, '\t')
			default:
				// bilinmeyen kaçış karakteri
				current = append(current, c)
			}
			escapeNext = false
			continue
		}

		if c == '\\' && inQuotes {
			escapeNext = true
			continue
		}

		if c == '"' {
			if inQuotes {
				// string bitti
				result = append(result, string(current))
				current = current[:0]
				inQuotes = false
			} else {
				// string başladı
				inQuotes = true
			}
			continue
		}
		if inQuotes {
			current = append(current, c)
		}
	}
	return result
}
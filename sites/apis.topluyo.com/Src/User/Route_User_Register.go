/*
Register a new user
{
  "email" : "test@gmail.com",
  "pass"  : "12345678.",
}*/
func Route_User_Register(r *TopluyoRequest, param *TopluyoParameters) Response {

  user_id := r.UserID()
  if(user_id>0){
    return Error(nil,"you are logined already")
  }
  
  email := String(param,"email")
  email  = NormalizeEmail(email)
  email  = CorrectEmail(email)
  if(email==""){
    return Error(email,"this is not a valid email address")
  }
  
  if(IsAcceptableEmail(email)==false){
    return Error(email,"this mail address not accept")
  }

  email_is_used := SelectInt("SELECT COUNT(*) FROM `user` WHERE `email`=?",email)
  if(email_is_used>0){
    return Error(email,"this email address is being used by another user")
  }

  password := strings.TrimSpace(String(param,"pass"))
  if(len(password)<8){
    return Error(nil,"password must be at least 8 characters long")
  }
  if(HasCharacter(password)==false){
    return Error(nil,"the password must have at least one character")
  }
  if(HasSpecialCharacter(password)==false){
    return Error(nil,"the password must contain at least one special character")
  }
  

  ip := r.UserIP
  is_registered_by_this_ip := SelectInt("SELECT COUNT(*) FROM `user` WHERE `user`.`created_ip`=? AND `user`.`created_at` >= NOW() - INTERVAL 1 DAY",ip)
  if(is_registered_by_this_ip>0){
    return Error(nil,"another user has registered with this IP address")
  }


  ref := Int(param,"ref")
  nick := "u"+random_hex(16)
  email_verify_code := "verify"+random_hex(32)
  user_pass, err := hash_user_pass(password)
  if(err != nil){
    return Error(nil,"system error")
  }
  name := RandomUsername()

  id := Insert("INSERT INTO `user` (`nick`,`name`,`email`,`pass`,`email_verify_code`,`ref`,`created_ip`) VALUES (?,?,?,?,?,?,?)",
                                     nick,name,email,user_pass,email_verify_code,ref,ip)

  if(id>0){
    email_subject :=  name + " topluyo'ya hoşgeldin =)"
    email_link    := "https://topluyo.com/~auth/?action=verify-email-code&code="+email_verify_code
    email_body    := ""+email_subject+"Aktivasyon kodun: "+email_link+""
    email_from    := "topluyo.com ekibi =)"

    id = Insert("INSERT INTO `email_list` (`from`,`address`,`subject`,`body`) VALUES(?,?,?,?)",
                    email_from,email,email_subject,email_body)
    if(id>0){
      return Success(nil,"email sended")
    }else{
      return Error(nil, "system error")
    }
  }
  return Error(nil,"system error")  
}


func CorrectEmail(email string) string {
	email = strings.TrimSpace(email)
	if email == "" {
		return ""
	}
	if _, err := mail.ParseAddress(email); err != nil {
		return ""
	}
	parts := strings.Split(email, "@")
	if len(parts) != 2 {
		return ""
	}
	domain := parts[1]
	if len(domain) == 0 || strings.HasPrefix(domain, ".") || strings.HasSuffix(domain, ".") {
		return ""
	}
	if !strings.Contains(domain, ".") || strings.Contains(domain, "..") {
		return ""
	}
	return email
}



// acceptableDomains hızlı kontrol için map'e alındı
var acceptableDomains = map[string]struct{}{
	"gmail.com":       {},
	"yahoo.com":       {},
	"outlook.com":     {},
	"hotmail.com":     {},
	"icloud.com":      {},
	"mail.yandex.com": {},
	"mail.ru":         {},
	"gmx.com":         {},
	"topluyo.com":     {},
	"proton.me":       {},
	"hazalhost.com":   {},
}

// IsAcceptableEmail returns true if email ends with an allowed domain
func IsAcceptableEmail(email string) bool {
	email = strings.TrimSpace(email)
	if email == "" {
		return false
	}

	at := strings.LastIndex(email, "@")
	if at < 0 || at == len(email)-1 {
		return false
	}

	domain := strings.ToLower(email[at+1:])
	_, ok := acceptableDomains[domain]
	return ok
}



// normalizeDomains nokta kaldırılacak servisler
var normalizeDomains = map[string]struct{}{
	"gmail.com":       {},
	"googlemail.com":  {},
}

// NormalizeEmail email adresini normalize eder
func NormalizeEmail(email string) string {
	email = strings.TrimSpace(email)
	parts := strings.Split(email, "@")
	if len(parts) != 2 {
		return strings.ToLower(email) // Geçersiz formatta sadece küçült
	}

	local := parts[0]
	domain := strings.ToLower(parts[1])

	if _, ok := normalizeDomains[domain]; ok {
		local = strings.ReplaceAll(local, ".", "") // Gmail için noktaları kaldır
	}

	return local + "@" + domain
}


func HasCharacter(password string) bool {
	for _, ch := range password {
		if unicode.IsLetter(ch) {
			return true
		}
	}
	return false
}

func HasSpecialCharacter(s string) bool {
	for _, ch := range s {
		if !unicode.IsLetter(ch) && !unicode.IsNumber(ch) {
			return true
		}
	}
	return false
}



func RandomUsername() string {
	rand.Seed(time.Now().UnixNano())

	firstWords := []string{"Zeki", "Analitik", "Enerjik", "Yenilikçi", "Pratik", "Dinamik"}
	secondWords := []string{"Aslan", "Bozkurt", "Kaplan", "Atmaca", "Bora", "Yıldırım", "Akıncı", "Şahin", "Kartal"}
	thirdWords := []string{"Parçası", "Yavrusu", "Neferi"}

	first := firstWords[rand.Intn(len(firstWords))]
	second := secondWords[rand.Intn(len(secondWords))]
	third := thirdWords[rand.Intn(len(thirdWords))]

	return first + " " + second + " " + third
}
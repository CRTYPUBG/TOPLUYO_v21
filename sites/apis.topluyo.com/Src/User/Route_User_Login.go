/*
Login user and send client key
{
  "email" : "test@example.com",
  "pass"  : "12345678"
}*/
func Route_User_Login(r *TopluyoRequest, param *TopluyoParameters) Response {
	email := NormalizeEmail( String(param,"email") )
	pass  := String(param,"pass")
	hash := hash_user_pass(pass)
  if( Limiter("user/login/"+email,0,5,600) && Limiter("user/login",r.UserID(),2,10) && Limiter("user/login",r.UserID(),10,600) ){
    var id int
    var blocked int
		var email_verify int
    db.QueryRow("SELECT `id`,`blocked`,`email_verify` FROM `user` WHERE `email`=? AND `pass`=? LIMIT 1",email,hash).Scan(&id,&blocked,&email_verify)
    if(id==0){
      return Error(nil,"incorrect password")
    }
    if(blocked!=0){
      return Error(nil,"you are blocked")
    }
		if(email_verify==0){
			return Error(nil,"your email not verified")
		}
    token := login(r,id) 
    return Success( token,"login success" )
  }else{
    return Error(nil,"rate limit error")
  } 
}





func login(r *TopluyoRequest,userID int) string {
  
  loginTime := 86400 * 365
	token := generate_session_hash(userID)
	createdAt := time.Now().Unix()
	expire := createdAt + int64(loginTime)

	// Get IP
	ip := r.UserIP()

	info, _ := json.Marshal(map[string]string{
		"browser": r.UserBROWSER(),
		"os":      r.UserOS(),
	})

  db.Exec(`
      INSERT INTO session (user_id, token, ip, info, created_at, expire)
      VALUES (?, ?, ?, ?, ?, ?)
  `, userID, token, ip, string(info), createdAt, expire)

	return token
}
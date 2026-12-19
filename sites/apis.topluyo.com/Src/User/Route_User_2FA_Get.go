/*
Returns 2fa code before verified*/
func Route_User_2FA_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }
  user := Model_Private_User(user_id)
  if(len(user.DATA2fa)<1){
    key, err := totp.Generate(totp.GenerateOpts{
      Issuer      : "Topluyo",
      AccountName : user.Email,
    })
    if err != nil {
      return Error(nil,"system error")
    }
    db.Exec("UPDATE `user` SET `2fa`=? WHERE `id`=?",key.Secret(),user_id);
    return Success(key.Secret());
    //fmt.Println("Secret:", key.Secret())          // store in DB
    //fmt.Println("Auth URL:", key.URL())           // QR code link
  }

  
  return Success( user.DATA2fa )
}
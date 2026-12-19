/*
Login with QR code
{
  "public_key":"XXXXXXXXXXXXXXXXXXXX"
}*/
func Route_User_QR_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  public_key := String(param,"public_key")
  if(len(public_key)<64){
    return Error(nil,"public key length must be great then 64 ")
  }
  


  request_id := SelectInt("SELECT `user_id` FROM `login_qr` WHERE `public_key`=? AND `public_key`!=''",public_key)

  if(request_id>0 && user_id<0){
    client_key := login(r,request_id)
    return Success(map[string]interface{}{
      "client_key": client_key,
    },"login success")
  }
  if(request_id<0 && user_id>0){
    //Cihaza oturum açtır
    Update("UPDATE `login_qr` SET client_id=? WHERE `public_key`=? AND `public_key`!=''",user_id,public_key)
    return Success(nil,"will login")
  }


  return Error( nil,"system error" )

}
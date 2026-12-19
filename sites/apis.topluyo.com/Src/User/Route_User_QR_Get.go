/*
Get qr for login
{
  "private_key":"XXXXXXXXXXXXXXXXXXXX"
}*/
func Route_User_QR_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  private_key := String(param,"private_key")
  if(len(private_key)<64){
    return Error(nil,"private key length must be great then 64 ")
  }
  public_key := random_hex(64)
  

  Delete("DELETE FROM `login_qr` WHERE created_at < (NOW() - INTERVAL 10 SECOND)")
  
  client_id := SelectInt("SELECT `client_id` FROM `login_qr` WHERE `private_key`=? AND `user_id`=?",private_key,user_id)

  if(client_id!=0){
    client_key := login(r,client_id)
    defer Delete("DELETE FROM `login_qr` WHERE `private_key`=? AND `user_id`=?",private_key,user_id)
    return Success(map[string]interface{}{
      "client_key": client_key,
    },"login success")
  }

  response := Update("REPLACE INTO `login_qr` (`user_id`,`public_key`,`private_key`) VALUES(?,?,?)",
    user_id,public_key,private_key)

  if(response>0){
    return Success(map[string]interface{}{
      "public_key": public_key,
    })
  }
  return Error( nil,"system error" )
}
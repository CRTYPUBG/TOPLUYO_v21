/*
Get a new pass for app. Returns "pass_code" for pass/use
{}*/
func Route_Pass_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id    := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  if(!Limiter("route/pass/get",user_id,10,10)){
    return Error(nil,"rate limit error")
  }
  code := random_hex(64)
  Insert("INSERT INTO `pass` (user_id,pass_code) VALUES(?,?)",user_id,code)
  return Success(code)
}
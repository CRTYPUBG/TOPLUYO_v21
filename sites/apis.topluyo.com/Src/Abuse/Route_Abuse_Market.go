/*
Report Market App
{
  "app_id":659,
  "reason_text":"This is not legal"
}*/
func Route_Abuse_Market(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }
  if(!Limiter("abuse/market",user_id,5,60*60)){
    return Error(nil,"rate limit error")
  }
  Type := "market_app"
  reason_text := String(param,"reason_text")
  id := Add_Abuse(Type,app_id,user_id,reason_text)
  return Success(id)
}
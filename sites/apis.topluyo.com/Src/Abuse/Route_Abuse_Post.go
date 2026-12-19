/*
Report Post
{
  "post_id":659,
  "reason_text":"This is not legal"
}*/
func Route_Abuse_Post(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  post_id := Int(param,"post_id")
  if(post_id<1){
    return Error(nil,"post not found")
  }
  if(!Limiter("abuse/post",user_id,5,60*60)){
    return Error(nil,"rate limit error")
  }
  Type := "post"
  reason_text := String(param,"reason_text")
  id := Add_Abuse(Type,post_id,user_id,reason_text)
  return Success(id)
}

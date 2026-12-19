/*
Returns messages
{
  "user_id": 1
}*/
func Route_Message_Read(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  remote_id := Int(param,"user_id")
  if(remote_id<0){
    return Error(nil,"user not found")
  }
  count := Update("UPDATE `message` SET seen=1 WHERE `source_user_id`=? AND `target_user_id`=? AND seen!=1",user_id,remote_id)
  return Success(count)
}
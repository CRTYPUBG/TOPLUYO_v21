/*
Delete channel from channel_id
{
  "channel_id": 1
}*/
func Route_Channel_Del(r *TopluyoRequest, param *TopluyoParameters) Response {

  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  channel_id := Int(param,"channel_id")
  if(channel_id<1){
    return Error(0,"channel not found")
  }
  channel := Get_Channel(channel_id)
  if(channel==nil){
    return Error(0,"channel not found")
  }

  access := Func_Permission_Power(channel.GroupID,user_id)

  if(access.Channel==0){
    return Error(0,"permission problem")
  }

  defer Signal(channel.GroupID,0,0,"-groups."+IntegerToString(channel.GroupID)+".$channel."+ IntegerToString(channel_id) )

  return Success(Delete_Channel(channel_id),"channel deleted")
  
}
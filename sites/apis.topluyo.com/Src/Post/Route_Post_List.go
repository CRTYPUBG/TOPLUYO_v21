/*
Returns post in channel
{
  "channel_id": 17,
  "after": 0,
  "before": 999999999 
}
Returns post in channel
{
  "group_nick": "Kurumsal",
  "channel_nick": "guncellemeler",
  "after": 0,
  "before": 999999999 
}*/
func Route_Post_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id    := r.UserID()
  channel_id := Int(param,"channel_id")
  after      := Int(param,"after",0)
  before     := Int(param,"before",999999999)

  if(channel_id<1){
    group_nick   := String(param,"group_nick")
    channel_nick := String(param,"channel_nick")
    channel_id    = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?",group_nick,channel_nick)
  }


  if(channel_id<1){
    return Error(0,"channel not found")
  }
  access     := Func_Permission_Channel(channel_id,user_id)
  if(access==0){
    return Error(0,"permission problem")
  }
  
  return Success( List_Post(channel_id,after,before) )
}
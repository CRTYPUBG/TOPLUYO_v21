/*
Change channel orders by id
{
  "group_id": 1,
  "channel_ids": "1627,938,1576,629,586,927,778,713,226,466,349,209,47,1542"
}*/
func Route_Channel_Sort(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  group_id := Int(param,"group_id")

  access := Func_Permission_Power(group_id,user_id)
  if(access.Channel==0){
    return Error(0,"permission problem")
  }

  channel_ids := String(param,"channel_ids")
  ids := SplitInt(channel_ids)

  for index, id := range ids {
    db.Exec("UPDATE `channel` SET `order` = ? WHERE `id`=? AND `group_id`=?",index,id,group_id)
  }

  defer Signal(group_id,0,0,"channel:"+channel_ids)

  return Success(1)
}
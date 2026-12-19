/*
Delete all data from group
{
  "group_id": 2189
}*/
func Route_Group_Del(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  group_id := SelectInt("SELECT `id` FROM `group` WHERE `id`=? AND `owner_id`=? LIMIT 1",
    Int(param,"group_id"),user_id)

  if(group_id==0){
    return Error(nil,"group not found")
  }

  Delete("DELETE FROM `channel` WHERE `group_id`=?",group_id)
  Delete("DELETE FROM `group` WHERE `id`=?",group_id)

  return Success(group_id)
}
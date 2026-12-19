/*
Change group orders by id
{
  "group_ids": "1627,938,1576,629,586,927,778,713,226,466,349,209,47,1542"
}*/
func Route_Group_Sort(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  

  group_ids := String(param,"group_ids")
  ids := SplitInt(group_ids)

  for index, id := range ids {
    go Update("UPDATE `member` SET `order` = ? WHERE `user_id`=? AND `group_id`=?",index,user_id,id)
  }

  return Success(1)
}
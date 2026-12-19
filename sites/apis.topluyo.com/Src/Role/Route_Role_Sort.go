/*
Change role orders by number
{
  "group_id": 1,
  "role_ids": "1627,938,1576,629,586,927,778,713,226,466,349,209,47,1542"
}*/
func Route_Role_Sort(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  group_id := Int(param,"group_id")

  access := Func_Permission_Power(group_id,user_id)
  if(access.Role==0){
    return Error(0,"permission problem")
  }

  role_ids := String(param,"role_ids")
  ids := SplitInt(role_ids)

  for index, id := range ids {
    db.Exec("UPDATE `role` SET `order` = ? WHERE `id`=? AND `group_id`=?",index,id,group_id)
  }

  defer Signal(group_id,0,0,"role:"+role_ids)

  return Success(1)
  
}
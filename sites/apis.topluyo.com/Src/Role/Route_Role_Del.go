/*
Delete role, from id
{
  "role_id": 2087
}*/
func Route_Role_Del(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  role_id := Int(param,"role_id")
  role := Model_Role_Private(role_id)
  if(role==nil){
    return Error(0,"role not found")
  }
  
  access := Func_Permission_Power(role.GroupID,user_id)

  if(access.Role==0){
    return Error(0,"permission problem")
  }

  count := Delete_Role(role_id)

  
  defer Signal(role.GroupID,0,0,"-groups."+IntegerToString(role.GroupID)+".$role."+IntegerToString(role.ID) )
  return Success(count,"role deleted")
}
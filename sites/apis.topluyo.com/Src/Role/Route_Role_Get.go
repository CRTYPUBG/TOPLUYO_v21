/*
Returns role info
{ "role_id": 2 }*/
func Route_Role_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  role_id := Int(param,"role_id")
  if(role_id<1){ 
    return Error(0,"role not found")
  }
  role_public := Model_Role_Public(role_id)
  if(role_public==nil){
    return Error(0,"role not found")
  }

  access := Func_Permission_Power(role_public.GroupID,r.UserID())
  if(access.Role==1){
    role_private := Model_Role_Private(role_id)
    return Success(role_private)
  }
  return Success(role_public)
}
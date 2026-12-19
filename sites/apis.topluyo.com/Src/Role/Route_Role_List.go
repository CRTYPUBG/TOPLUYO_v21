/*
Returns group roles
{ "group_id": 1 }*/
func Route_Role_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }
  
  access := Func_Permission_Power(group_id,r.UserID())
  if(access.Role==1){
    return Success(List_Role_Private(group_id))
  }else{
    return Success(List_Role_Public(group_id))
  }
}
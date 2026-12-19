/*
Returns current user membership info
{
  "group_id":1
}*/
func Route_Member_Info(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  
  group_id := r.GroupID()
  if(group_id<0){ 
    return Error(0,"group not found")
  }

  

  return Success(Model_Member(group_id,user_id))
}
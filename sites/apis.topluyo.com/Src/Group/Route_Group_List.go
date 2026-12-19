/*
Returns current user groups
{}*/
func Route_Group_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }
  return Success(List_Group_From_User_ID(user_id),"mygroups")
}
/*
Returns groups current user owned
{}
Returns groups by owner id
{
  "owner_id": 1
}*/
func Route_User_Groups(r *TopluyoRequest, param *TopluyoParameters) Response {
  owner_id := Int(param,"owner_id")
  if(owner_id>0){
    return Success(List_Group_From_User_Owner(owner_id))
  }

  id := r.UserID()
  if (id>0){
    return Success( List_Group_From_User_Owner( id ) )
  }
  return Error(nil, "user not logined")
}
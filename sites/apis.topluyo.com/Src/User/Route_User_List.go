/*
List users by user_ids, max is 100
{
  "user_ids": "1,2"
}*/
func Route_User_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_ids := FixIntList(String(param,"user_ids"))
  items := List_Users(user_ids)
  return Success( items )
}
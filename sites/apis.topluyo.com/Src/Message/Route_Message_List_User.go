/*
Returns list of user messages
{}*/
func Route_Message_List_User(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  return Success( List_Messages(user_id,0) )
}
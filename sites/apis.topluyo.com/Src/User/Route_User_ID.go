/*
Returns current user id
{}
*/
func Route_User_ID(r *TopluyoRequest, param *TopluyoParameters) Response {
  return Success(r.UserID())
}
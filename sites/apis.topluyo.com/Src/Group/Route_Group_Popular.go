/*
Returns popular groups
{}*/
func Route_Group_Popular(r *TopluyoRequest, param *TopluyoParameters) Response {
  return Success( List_Group_Popular(),"populars")
}
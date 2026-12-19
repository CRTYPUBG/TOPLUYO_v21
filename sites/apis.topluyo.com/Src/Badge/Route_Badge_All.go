/*
Return all badges, for first time*/
func Route_Badge_All(r *TopluyoRequest, param *TopluyoParameters) Response {
  return Success(List_Badge_All())
}
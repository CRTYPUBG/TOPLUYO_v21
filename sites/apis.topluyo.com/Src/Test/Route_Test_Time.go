/*
Returns current server time
{}*/
func Route_Test_Time(r *TopluyoRequest, param *TopluyoParameters) Response {
  return Success( time.Now().Unix() )
}
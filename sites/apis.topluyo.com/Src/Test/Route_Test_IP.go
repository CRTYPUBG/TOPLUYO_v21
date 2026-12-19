/*
Returns current user remote ip address
{}*/
func Route_Test_IP(r *TopluyoRequest, param *TopluyoParameters) Response {
  if(Limiter("route/test",r.UserID(),4,10)){
    return Success( r.UserIP )
  }else{
    return Error(0,"rate limit exceeded")
  }
}
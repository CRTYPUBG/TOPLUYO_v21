/*
Returns current user power on channel
{ "channel_id": 1, "user_id": 1 }*/
func Route_Permission_Channel(r *TopluyoRequest, param *TopluyoParameters) Response {
  return Success( Func_Permission_Channel(Int(param,"channel_id"),Int(param,"user_id")) )
}
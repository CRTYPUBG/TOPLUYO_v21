/*
Returns channel info from channel_id
{
  "channel_id": 6236
}*/
/*
-20   🖥️ market uygulaması
1     💬 mesaj
2     🔊 ses
10    📺 web sitesi
20    🖥️ uygulama
0     📄 sayfa
3     ⬆️ soru-cevap
*/
func Route_Channel_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  channel_id := Int(param,"channel_id")
  if(channel_id<1){
    return Error(0,"channel not found")
  }
  channel := Get_Channel(channel_id)
  if(channel==nil){
    return Error(0,"channel not found")
  }
  power := Func_Permission_Channel(channel_id,user_id)
  if(power & 1 == 0){
    return Error(0,"permission denied")
  }
  return Success(channel)
}
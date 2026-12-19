/*
Create a comment by app_id
{
  "app_id": 20,
  "rate": 5,
  "text": "Çok güzel bir uygulama"
}*/
func Route_Market_Comment_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not found")
  }

  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }
  app_id = SelectInt("SELECT id FROM app WHERE id=?",app_id)
  if(app_id<1){
    return Error(nil,"app not found")
  }

  rate := Int(param,"rate")
  if(rate<1 || rate>5){
    return Error(nil,"rate value error")  
  }
  
  text := String(param,"text")

  id := Insert("REPLACE INTO app_comment (app_id,user_id,rate,text) VALUES (?,?,?,?)",
                                          app_id,user_id,rate,text)

  if(id>0){
    signal := "?$market_comment."+ToString(app_id)+" /!api/market/comment/list {\"app_id\":"+ToString(app_id)+"} idfy"
    defer Signal(0,0,user_id,signal)
    return Success(id,"comment added")
  }

  return Error(nil,"problem accoured")
}
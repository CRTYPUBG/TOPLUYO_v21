/*
Add app into library
{
  "app_id": 20
}*/
func Route_Market_Library_Add(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }
  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }
  app_id = SelectInt("SELECT id FROM app WHERE id=?",app_id)
  if(app_id<1){
    return Error(nil,"app not found")
  }


  id := Insert("REPLACE INTO `app_library` (user_id,app_id) VALUES(?,?)",user_id,app_id)
  list := List_Market(-1,app_id,"",0,-1,"",1)
  if(len(list)==1){
    var app Struct_List_Market = list[0]
    defer Signal(0,0,user_id,">$app_library."+ToString(app_id)+" " + ToJson(app))
  }
  return Success( id, "app added into library" )
}
/*
Set social account by logined user
{
  "app_id" : 762
}*/
func Route_User_Set_Slide(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }
  
  app_id := Int(param,"app_id")
  app    := Get_App(app_id)
  
  if(app==nil){
    return Error(nil,"app not found")
  }

  if(app.AppTypeID!=13){
    return Error(nil,"app is not slide")
  }

  if(app.Price!=0){
    return Error(nil,"bu kodu henüz yazmadık!")
  }


  id := Insert("REPLACE INTO `app_library` (user_id,app_id) VALUES(?,?)",user_id,app_id)
  list := List_Market(-1,app_id,"",0,-1,"",1)
  if(len(list)==1){
    var app Struct_List_Market = list[0]
    defer Signal(0,0,user_id,">$app_library."+ToString(app_id)+" " + ToJson(app))
  }
  

  code := app.Css
  Update("UPDATE `user` SET `background`=? WHERE `id`=?", code, user_id)

  return Success( id, "app added into library" )
}
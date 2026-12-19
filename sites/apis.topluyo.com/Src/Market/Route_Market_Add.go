/*
Create a new app
{
  "name"   : "",
  "app_type_id"   : "1",
  "description"   : ""
}*/
func Route_Market_Add(r *TopluyoRequest, param *TopluyoParameters) Response {

  user_id       := r.UserID()

  name          := String(param,"name") 
  app_type_id   := Int(param,"app_type_id") 
  description   := String(param,"description") 
  image         := String(param,"image") 
  icon          := String(param,"icon") 
  
  if(user_id<1){
    return Error(nil,"user not found")
  }
  if(image!="" && strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }
  if(icon!="" && strings.HasPrefix(icon, "https://cdn.topluyo.com/")==false) {
    return Error(0,"icon not found")
  }
  image = ""
  icon  = ""
  
  none_verified := SelectInt("SELECT COUNT(id) FROM `app` WHERE `user_id`=? AND `verify`=0 AND `hide`=0",user_id)
  if(none_verified>2){
    return Error(nil,"you have already a draft application")
  }
  id := Add_App(user_id,app_type_id,"",name,description,image,icon,"","","",0)
  defer Signal(0,0,user_id,">$myapps."+ToString(id)+" " +ToJson( First( List_Market(-1,id,"",0,-1,"",1) ) ))
  return Success( id ,"app created" )

}
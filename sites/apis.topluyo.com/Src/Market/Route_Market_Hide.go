/*
Hide-Delete app in my Market Place
{
  "app_id": 8
}*/
func Route_Market_Hide(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not logined")
  }
  
  app_id := Int(param,"app_id")
 
  success := Update("UPDATE `app` SET `hide`=1,`verify`=0 WHERE `user_id`=? AND `id`=?",user_id,app_id)

  if(success==0){
    return Error(nil, "app not found")
  }

  Delete("DELETE FROM `app_revision` WHERE `app_id`=? AND verified=0",app_id)
  go Signal(0,0,user_id,"=$myapps."+ToString(app_id)+".hide 1")
  go Signal(0,0,user_id,"=$myapps."+ToString(app_id)+".verify 0")
  return Success(success)
}
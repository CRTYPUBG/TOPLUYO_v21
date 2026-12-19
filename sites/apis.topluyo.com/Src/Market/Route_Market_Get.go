/*
Returns app by id
{
  "app_id": 20
}*/
func Route_Market_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()

  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }

  list := List_Market(-1,app_id,"",0,-1,"",1)
  if(len(list)==1){
    var app Struct_List_Market = list[0]
    if(app.AppTypeID==11){
      app.InstallCount = SelectInt("SELECT COUNT(id) FROM `member` WHERE `user_id`=?",app.PublisherID)
    }
    if(app.AppTypeID==13){
      app.InstallCount = SelectInt("SELECT COUNT(`user_id`) FROM `app_library` WHERE `app_id`=?",app.ID)
    }
    if(app.Verify==1 ) {
      return Success(app)
    }
    if(app.PublisherID==user_id){
      return Success(app)
    }
    if(user_id<4 && user_id>0){
      return Success(app)
    }
  }
  return Error(nil,"app not found")
}
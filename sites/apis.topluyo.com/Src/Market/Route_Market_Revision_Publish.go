/*
Send publish last revision
{
  "app_id": 999
}*/
func Route_Market_Revision_Publish(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil,"user not found")
  }

  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }

  app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?",app_id,user_id)
  if(app_id<1){
    return Error(nil,"app not found")
  }
    
  lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0 ORDER BY id DESC LIMIT 1",app_id)

  if(lastRevisionID==0){
    return Error(nil,"you have not a revision")
  }else{
    id := Update("UPDATE app_revision SET reason='', request_time=NOW(), request=1 WHERE id=? AND request=0",lastRevisionID)
    if(id==1){
      return Success(id,"request sended")
    }else{
      return Success(id,"request sended, please wait")
    }
  }
}
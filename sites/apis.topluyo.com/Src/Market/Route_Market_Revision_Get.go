/*
Get last revision by app_id
{
  "app_id": 9999
}*/
func Route_Market_Revision_Get(r *TopluyoRequest, param *TopluyoParameters) Response {
  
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
    app := First( List_Market(-1,app_id,"",0,-1,"",1) )
    return Success( app )
  }
  return Success( Model_Revision(lastRevisionID) )
}
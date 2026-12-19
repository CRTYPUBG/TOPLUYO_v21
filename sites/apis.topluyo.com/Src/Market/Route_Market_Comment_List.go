/*
List Market comments by app_id
{
  "app_id": 20
}*/
func Route_Market_Comment_List(r *TopluyoRequest, param *TopluyoParameters) Response {
  app_id := Int(param,"app_id")
  if(app_id<1){
    return Error(nil,"app not found")
  }

  return Success( List_AppComment(app_id,20) )
}
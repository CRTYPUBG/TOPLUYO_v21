/*
Set revision to app
{
  "app_id": 9999,
  "name"   : ""
  "description"   : ""
  "image"   : "https://cdn.topluyo.com/app/icon/...."
  "icon"   : "https://cdn.topluyo.com/app/icon/...."
}*/
func Route_Market_Revision_Set_Content(r *TopluyoRequest, param *TopluyoParameters) Response {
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

  name          := String(param,"name") 
  description   := String(param,"description") 
  image         := String(param,"image") 
  icon          := String(param,"icon") 

  if(image!="" && strings.HasPrefix(image, "https://cdn.topluyo.com/")==false) {
    return Error(0,"image not found")
  }
  if(icon!="" && strings.HasPrefix(icon, "https://cdn.topluyo.com/")==false) {
    return Error(0,"icon not found")
  }

  lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0 ORDER BY id DESC LIMIT 1",app_id)

  if(lastRevisionID==0){
    lastRevisionID = Insert("INSERT INTO app_revision (app_id,app_type_id,name,description,image,icon,link,webhook,css)" +
                           "(SELECT id,app_type_id,name,description,image,icon,link,webhook,css FROM `app` WHERE `id`=? LIMIT 1)",app_id)    
  }


  is_request := SelectInt("SELECT request FROM app_revision WHERE id=?",lastRevisionID)
  if(is_request==1){
    return Error(nil,"plase wait accept or reject your verify request")
  }
  id := Update("UPDATE app_revision SET name=?,description=?,image=?,icon=? WHERE id=?",name,description,image,icon,lastRevisionID)
  return Success(id,"revision updated")

}
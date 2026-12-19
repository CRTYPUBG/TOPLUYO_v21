/*
Set revision to app
{
  "app_id": 9999,
  "link"    : "https://xxxxx"
  "css"     : "body{filter:grayscale(1)}"
  "webhook" : "https://xxxxxxxxxx"
  "app_type_id"   : 1
}*/
func Route_Market_Revision_Set_Detail(r *TopluyoRequest, param *TopluyoParameters) Response {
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

  link          := String(param,"link") 
  webhook       := String(param,"webhooh") 
  css           := String(param,"css") 
  app_type_id   := Int(param,"app_type_id") 

  if( link!="" && IsValidURL(link)==false){
    return Error(nil,"app link not verified")
  }
  if( webhook!="" && IsValidURL(webhook)==false){
    return Error(nil,"app webhook not verified")
  }

  lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0",app_id)
  
  if(lastRevisionID==0){
    lastRevisionID = Insert("INSERT INTO app_revision (app_id,app_type_id,name,description,image,icon,link,webhook,css)" +
                           "(SELECT id,app_type_id,name,description,image,icon,link,webhook,css FROM `app` WHERE `id`=? LIMIT 1)",app_id)    
  }

  is_request := SelectInt("SELECT request FROM app_revision WHERE id=?",lastRevisionID)
  if(is_request==1){
    return Error(nil,"plase wait accept or reject your verify request")
  }
  id := Update("UPDATE app_revision SET link=?,webhook=?,css=?,app_type_id=? WHERE id=?",link,webhook,css,app_type_id,lastRevisionID)
  return Success(id,"revision updated")



}





func IsValidURL(s string) bool {
	if strings.TrimSpace(s) == "" {
		return false
	}
	u, err := url.Parse(s)
	if err != nil {
		return false
	}
	if u.Scheme == "" || u.Host == "" {
		return false
	}
	if u.Scheme != "http" && u.Scheme != "https" {
		return false
	}
	host := u.Hostname()
	if host == "" {
		return false
	}
	if strings.EqualFold(host, "localhost") {
		return false
	}
	if ip := net.ParseIP(host); ip != nil {
		return true
	}
	if strings.Contains(host, ".") {
		return true
	}
	return false
}

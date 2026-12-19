/*
SELECT id,user_id,token,ip,info,created_at,expire,name,push_endpoint,vapid_public_key,vapid_private_key 
FROM `session`*/
type Struct_Get_Session struct {
  ID                        int         `db:"id" json:"id"`     
  UserID                    int         `db:"user_id" json:"user_id"`
  Token                     string      `db:"token" json:"token"`
  Ip                        string      `db:"ip" json:"ip"`     
  Info                      string      `db:"info" json:"info"` 
  CreatedAt                 int         `db:"created_at" json:"created_at"`
  Expire                    int         `db:"expire" json:"expire"`
  Name                      string      `db:"name" json:"name"` 
  PushEndpoint              string      `db:"push_endpoint" json:"push_endpoint"`
  VapidPublicKey            string      `db:"vapid_public_key" json:"vapid_public_key"`
  VapidPrivateKey           string      `db:"vapid_private_key" json:"vapid_private_key"`
}

func Add_Session(UserID int, Token string, Ip string, Info string, CreatedAt int, Expire int, Name string, PushEndpoint string, VapidPublicKey string, VapidPrivateKey string, ) int {
  res,err := db.Exec("INSERT INTO `session` (`user_id`,`token`,`ip`,`info`,`created_at`,`expire`,`name`,`push_endpoint`,`vapid_public_key`,`vapid_private_key`) VALUES (?,?,?,?,?,?,?,?,?,?)",
    UserID, Token, Ip, Info, CreatedAt, Expire, Name, PushEndpoint, VapidPublicKey, VapidPrivateKey,)

  if(err!=nil){
    log.Println("(Add_Session) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Session(id int,UserID int, Token string, Ip string, Info string, CreatedAt int, Expire int, Name string, PushEndpoint string, VapidPublicKey string, VapidPrivateKey string, ) int {
  res,err := db.Exec("UPDATE `session` SET `user_id` = ?,`token` = ?,`ip` = ?,`info` = ?,`created_at` = ?,`expire` = ?,`name` = ?,`push_endpoint` = ?,`vapid_public_key` = ?,`vapid_private_key` = ? WHERE `id`=?",
    UserID, Token, Ip, Info, CreatedAt, Expire, Name, PushEndpoint, VapidPublicKey, VapidPrivateKey,  id)

  if(err!=nil){
    log.Println("(Add_Session) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Session(id int) int {
  res,err := db.Exec("DELETE FROM `session` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Session) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Session(id int) *Struct_Get_Session {
  var s Struct_Get_Session
  query := "SELECT id,user_id,token,ip,info,created_at,expire,name,push_endpoint,vapid_public_key,vapid_private_key "+
"FROM `session` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.ID,
    &s.UserID,
    &s.Token,
    &s.Ip,
    &s.Info,
    &s.CreatedAt,
    &s.Expire,
    &s.Name,
    &s.PushEndpoint,
    &s.VapidPublicKey,
    &s.VapidPrivateKey,
  )
  if(err!=nil){
    log.Println("(Add_Session) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}

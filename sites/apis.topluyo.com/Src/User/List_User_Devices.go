/*
SELECT id,user_id,token,ip,info,created_at,expire,name FROM `session` WHERE `user_id`=$user_id(1)*/
type Struct_List_User_Devices struct {
  ID                        int         `db:"id" json:"id"`     
  UserID                    int         `db:"user_id" json:"user_id"`
  Token                     string      `db:"token" json:"token"`
  Ip                        string      `db:"ip" json:"ip"`     
  Info                      string      `db:"info" json:"info"` 
  CreatedAt                 int         `db:"created_at" json:"created_at"`
  Expire                    int         `db:"expire" json:"expire"`
  Name                      string      `db:"name" json:"name"` 
}

func List_User_Devices(user_id int, ) ([]Struct_List_User_Devices) {
  var l []Struct_List_User_Devices
  query := "SELECT id,user_id,token,ip,info,created_at,expire,name FROM `session` WHERE `user_id`=?"
  rows, err := db.Query(query, user_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_User_Devices) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_User_Devices
    err := rows.Scan(
      &s.ID,
      &s.UserID,
      &s.Token,
      &s.Ip,
      &s.Info,
      &s.CreatedAt,
      &s.Expire,
      &s.Name,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

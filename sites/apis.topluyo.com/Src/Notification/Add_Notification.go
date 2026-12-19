/*
SELECT `user_id`,`type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text` FROM `notification`*/
type Struct_Get_Notification struct {
  ID                        int         `db:"id" json:"id"`     
  UserID                    int         `db:"user_id" json:"user_id"`
  Type                      string      `db:"type" json:"type"` 
  SourceUserID              int         `db:"source_user_id" json:"source_user_id"`
  SourceGroupID             int         `db:"source_group_id" json:"source_group_id"`
  SourceChannelID           int         `db:"source_channel_id" json:"source_channel_id"`
  SourcePostID              int         `db:"source_post_id" json:"source_post_id"`
  Text                      string      `db:"text" json:"text"` 
}

func Add_Notification(UserID int, Type string, SourceUserID int, SourceGroupID int, SourceChannelID int, SourcePostID int, Text string, ) int {
  res,err := db.Exec("INSERT INTO `notification` (`user_id`,`type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text`) VALUES (?,?,?,?,?,?,?)",
    UserID, Type, SourceUserID, SourceGroupID, SourceChannelID, SourcePostID, Text,)

  if(err!=nil){
    log.Println("(Add_Notification) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Notification(id int,UserID int, Type string, SourceUserID int, SourceGroupID int, SourceChannelID int, SourcePostID int, Text string, ) int {
  res,err := db.Exec("UPDATE `notification` SET `user_id` = ?,`type` = ?,`source_user_id` = ?,`source_group_id` = ?,`source_channel_id` = ?,`source_post_id` = ?,`text` = ? WHERE `id`=?",
    UserID, Type, SourceUserID, SourceGroupID, SourceChannelID, SourcePostID, Text,  id)

  if(err!=nil){
    log.Println("(Add_Notification) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Notification(id int) int {
  res,err := db.Exec("DELETE FROM `notification` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Notification) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Notification(id int) *Struct_Get_Notification {
  var s Struct_Get_Notification
  query := "SELECT `user_id`,`type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text` FROM `notification` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.UserID,
    &s.Type,
    &s.SourceUserID,
    &s.SourceGroupID,
    &s.SourceChannelID,
    &s.SourcePostID,
    &s.Text,
  )
  if(err!=nil){
    log.Println("(Add_Notification) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}

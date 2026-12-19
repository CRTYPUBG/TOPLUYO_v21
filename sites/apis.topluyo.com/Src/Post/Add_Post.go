/*
SELECT `code`, `text`, `user_id`, `channel_id`, `editor_user_id` FROM `post`*/
type Struct_Get_Post struct {
  ID                        int         `db:"name" json:"id"`   
  Code                      string      `db:"code" json:"code"` 
  Text                      string      `db:"text" json:"text"` 
  UserID                    int         `db:"user_id" json:"user_id"`
  ChannelID                 int         `db:"channel_id" json:"channel_id"`
  EditorUserID              int         `db:"editor_user_id" json:"editor_user_id"`
}

func Add_Post(Code string, Text string, UserID int, ChannelID int, EditorUserID int, ) int {
  res,err := db.Exec("INSERT INTO `post` (`code`,`text`,`user_id`,`channel_id`,`editor_user_id`) VALUES (?,?,?,?,?)",
    Code, Text, UserID, ChannelID, EditorUserID,)

  if(err!=nil){
    log.Println("(Add_Post) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Post(id int,Code string, Text string, UserID int, ChannelID int, EditorUserID int, ) int {
  res,err := db.Exec("UPDATE `post` SET `code` = ?,`text` = ?,`user_id` = ?,`channel_id` = ?,`editor_user_id` = ? WHERE `id`=?",
    Code, Text, UserID, ChannelID, EditorUserID,  id)

  if(err!=nil){
    log.Println("(Add_Post) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Post(id int) int {
  res,err := db.Exec("DELETE FROM `post` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Post) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Post(id int) *Struct_Get_Post {
  var s Struct_Get_Post
  query := "SELECT `code`, `text`, `user_id`, `channel_id`, `editor_user_id` FROM `post` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.Code,
    &s.Text,
    &s.UserID,
    &s.ChannelID,
    &s.EditorUserID,
  )
  if(err!=nil){
    log.Println("(Add_Post) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}

/*
SELECT source_user_id,target_user_id,code,text,info FROM `message`*/
type Struct_Get_Message struct {
  ID                        int         `db:"id" json:"id"`     
  SourceUserID              int         `db:"source_user_id" json:"source_user_id"`
  TargetUserID              int         `db:"target_user_id" json:"target_user_id"`
  Code                      string      `db:"code" json:"code"` 
  Text                      string      `db:"text" json:"text"` 
  Info                      string      `db:"info" json:"info"` 
}

func Add_Message(SourceUserID int, TargetUserID int, Code string, Text string, Info string, ) int {
  res,err := db.Exec("INSERT INTO `message` (`source_user_id`,`target_user_id`,`code`,`text`,`info`) VALUES (?,?,?,?,?)",
    SourceUserID, TargetUserID, Code, Text, Info,)

  if(err!=nil){
    log.Println("(Add_Message) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Message(id int,SourceUserID int, TargetUserID int, Code string, Text string, Info string, ) int {
  res,err := db.Exec("UPDATE `message` SET `source_user_id` = ?,`target_user_id` = ?,`code` = ?,`text` = ?,`info` = ? WHERE `id`=?",
    SourceUserID, TargetUserID, Code, Text, Info,  id)

  if(err!=nil){
    log.Println("(Add_Message) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Message(id int) int {
  res,err := db.Exec("DELETE FROM `message` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Message) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Message(id int) *Struct_Get_Message {
  var s Struct_Get_Message
  query := "SELECT source_user_id,target_user_id,code,text,info FROM `message` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.SourceUserID,
    &s.TargetUserID,
    &s.Code,
    &s.Text,
    &s.Info,
  )
  if(err!=nil){
    log.Println("(Add_Message) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}

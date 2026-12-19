/*
SELECT `type`,`post_id`,`reporter_user_id`,`reporter_user_text` FROM `abuse`*/
type Struct_Get_Abuse struct {
  ID                        int         `db:"id" json:"id"`     
  Type                      string      `db:"type" json:"type"` 
  PostID                    int         `db:"post_id" json:"post_id"`
  ReporterUserID            int         `db:"reporter_user_id" json:"reporter_user_id"`
  ReporterUserText          string      `db:"reporter_user_text" json:"reporter_user_text"`
}

func Add_Abuse(Type string, PostID int, ReporterUserID int, ReporterUserText string, ) int {
  res,err := db.Exec("INSERT INTO `abuse` (`type`,`post_id`,`reporter_user_id`,`reporter_user_text`) VALUES (?,?,?,?)",
    Type, PostID, ReporterUserID, ReporterUserText,)

  if(err!=nil){
    log.Println("(Add_Abuse) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Abuse(id int,Type string, PostID int, ReporterUserID int, ReporterUserText string, ) int {
  res,err := db.Exec("UPDATE `abuse` SET `type` = ?,`post_id` = ?,`reporter_user_id` = ?,`reporter_user_text` = ? WHERE `id`=?",
    Type, PostID, ReporterUserID, ReporterUserText,  id)

  if(err!=nil){
    log.Println("(Set_Abuse) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Abuse(id int) int {
  res,err := db.Exec("DELETE FROM `abuse` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Delete_Abuse) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Abuse(id int) *Struct_Get_Abuse {
  var s Struct_Get_Abuse
  query := "SELECT `type`,`post_id`,`reporter_user_id`,`reporter_user_text` FROM `abuse` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.Type,
    &s.PostID,
    &s.ReporterUserID,
    &s.ReporterUserText,
  )
  if(err!=nil){
    log.Println("(Get_Abuse) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}

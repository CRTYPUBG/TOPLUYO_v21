/*
SELECT `old_nick`,`new_nick`,`user_id` FROM `nick_name_log` LIMIT 1*/
type Struct_Get_NickNameLog struct {
  ID                        int         `db:"name" json:"id"`   
  OldNick                   string      `db:"old_nick" json:"old_nick"`
  NewNick                   string      `db:"new_nick" json:"new_nick"`
  UserID                    int         `db:"user_id" json:"user_id"`
}

func Add_NickNameLog(OldNick string, NewNick string, UserID int, ) int {
  res,err := db.Exec("INSERT INTO `nick_name_log` (`old_nick`,`new_nick`,`user_id`) VALUES (?,?,?)",
    OldNick, NewNick, UserID)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_NickNameLog(id int,OldNick string, NewNick string, UserID int, ) int {
  res,err := db.Exec("UPDATE `nick_name_log` SET `old_nick` = ?,`new_nick` = ?,`user_id` = ? WHERE `id`=?",
    OldNick, NewNick, UserID,  id)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_NickNameLog(id int) int {
  res,err := db.Exec("DELETE FROM `nick_name_log` WHERE `id`=?",id)
  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_NickNameLog(id int) *Struct_Get_NickNameLog {
  var s Struct_Get_NickNameLog
  query := "SELECT `old_nick`,`new_nick`,`user_id` FROM `nick_name_log` LIMIT 1 WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.OldNick,
    &s.NewNick,
    &s.UserID,
  )
  if(err!=nil){
    log.Println(err)
    return nil
  }
  s.ID = id
  return &s
}

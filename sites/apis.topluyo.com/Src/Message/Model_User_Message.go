/*
SELECT `text`, `info`,`seen`,`source_user_id`, UNIX_TIMESTAMP(created_at) as 'created_time'
FROM `message` 
WHERE id=$id(54)*/
type Struct_Model_User_Message struct {
  Text                      string      `db:"text" json:"text"` 
  Info                      string      `db:"info" json:"info"` 
  Seen                      int         `db:"seen" json:"seen"` 
  SourceUserID              int         `db:"source_user_id" json:"source_user_id"`
  CreatedTime               int         `db:"created_time" json:"created_time"`
}

func Model_User_Message(id int, ) (*Struct_Model_User_Message) {
  var s Struct_Model_User_Message
  query := "SELECT `text`, `info`,`seen`,`source_user_id`, UNIX_TIMESTAMP(created_at) as 'created_time' "+
"FROM `message`  "+
"WHERE id=? LIMIT 1"
  err := db.QueryRow(query,id, ).Scan(
    &s.Text,
    &s.Info,
    &s.Seen,
    &s.SourceUserID,
    &s.CreatedTime,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_User_Message) #SQL:  ", err) }
    return nil
  }
  return &s
}

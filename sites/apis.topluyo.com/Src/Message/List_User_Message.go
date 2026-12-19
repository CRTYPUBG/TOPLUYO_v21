/*
SELECT `id`,`text`, `info`,`seen`,`source_user_id`, UNIX_TIMESTAMP(created_at) as 'created_time'
FROM `message` 
WHERE code=$code("u1-17") 
ORDER BY `id` DESC
LIMIT 200*/
type Struct_List_User_Message struct {
  ID                        int         `db:"id" json:"id"`     
  Text                      string      `db:"text" json:"text"` 
  Info                      string      `db:"info" json:"info"` 
  Seen                      int         `db:"seen" json:"seen"` 
  SourceUserID              int         `db:"source_user_id" json:"source_user_id"`
  CreatedTime               int         `db:"created_time" json:"created_time"`
}

func List_User_Message(code string, ) ([]Struct_List_User_Message) {
  var l []Struct_List_User_Message
  query := "SELECT `id`,`text`, `info`,`seen`,`source_user_id`, UNIX_TIMESTAMP(created_at) as 'created_time' " +
    "FROM `message`  " +
    "WHERE code=?  " +
    "ORDER BY `id` DESC " +
    "LIMIT 200"
  rows, err := db.Query(query, code, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_User_Message) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_User_Message
    err := rows.Scan(
      &s.ID,
      &s.Text,
      &s.Info,
      &s.Seen,
      &s.SourceUserID,
      &s.CreatedTime,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

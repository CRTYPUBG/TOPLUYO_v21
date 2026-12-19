/*
SELECT 
  `app_comment`.id,
  `app_comment`.text,
  `app_comment`.rate,
  `user`.name,
  `user`.nick,
  `user`.image FROM `app_comment` 
LEFT JOIN `user` 
ON `app_comment`.user_id = `user`.id 
WHERE `app_comment`.app_id = $app_id(20) 
ORDER BY `app_comment`.id DESC 
LIMIT $limit(5)*/
type Struct_List_AppComment struct {
  ID                        int         `db:"id" json:"id"`     
  Text                      string      `db:"text" json:"text"` 
  Rate                      int         `db:"rate" json:"rate"` 
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
}

func List_AppComment(app_id int, limit int, ) ([]Struct_List_AppComment) {
  var l []Struct_List_AppComment
  query := "SELECT  " +
    "  `app_comment`.id, " +
    "  `app_comment`.text, " +
    "  `app_comment`.rate, " +
    "  `user`.name, " +
    "  `user`.nick, " +
    "  `user`.image FROM `app_comment`  " +
    "LEFT JOIN `user`  " +
    "ON `app_comment`.user_id = `user`.id  " +
    "WHERE `app_comment`.app_id = ?  " +
    "ORDER BY `app_comment`.id DESC  " +
    "LIMIT ?"
  rows, err := db.Query(query, app_id, limit, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_AppComment) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_AppComment
    err := rows.Scan(
      &s.ID,
      &s.Text,
      &s.Rate,
      &s.Name,
      &s.Nick,
      &s.Image,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

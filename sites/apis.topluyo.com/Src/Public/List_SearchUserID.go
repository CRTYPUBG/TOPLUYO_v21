/*
SELECT 
  id as 'user_id',
  nick,
  name,
  image 
FROM `user` 
WHERE `id` = $id(1) LIMIT 1*/
type Struct_List_SearchUserID struct {
  UserID                    int         `db:"user_id" json:"user_id"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
}

func List_SearchUserID(id int, ) ([]Struct_List_SearchUserID) {
  var l []Struct_List_SearchUserID
  query := "SELECT  " +
    "  id as 'user_id', " +
    "  nick, " +
    "  name, " +
    "  image  " +
    "FROM `user`  " +
    "WHERE `id` = ? LIMIT 1"
  rows, err := db.Query(query, id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_SearchUserID) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_SearchUserID
    err := rows.Scan(
      &s.UserID,
      &s.Nick,
      &s.Name,
      &s.Image,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

/*
SELECT 
  id as 'user_id',
  nick,
  name,
  image 
FROM `user` 
WHERE 
  `nick` LIKE CONCAT( $nick("delibas"), "%") OR
  `name` LIKE CONCAT( $name("Hasan"), "%")
LIMIT 10*/
type Struct_List_SearchUser struct {
  UserID                    int         `db:"user_id" json:"user_id"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
}

func List_SearchUser(nick string, name string, ) ([]Struct_List_SearchUser) {
  var l []Struct_List_SearchUser
  query := "SELECT  " +
    "  id as 'user_id', " +
    "  nick, " +
    "  name, " +
    "  image  " +
    "FROM `user`  " +
    "WHERE  " +
    "  `nick` LIKE CONCAT( ?, \"%\") OR " +
    "  `name` LIKE CONCAT( ?, \"%\") " +
    "LIMIT 10"
  rows, err := db.Query(query, nick, name, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_SearchUser) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_SearchUser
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

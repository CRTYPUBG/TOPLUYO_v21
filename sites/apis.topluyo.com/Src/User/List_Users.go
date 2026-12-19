/*
SELECT id, name, nick, image FROM `user` WHERE id IN ($list("1,2")) LIMIT 20*/
type Struct_List_Users struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
}

func List_Users(list string, ) ([]Struct_List_Users) {
  var l []Struct_List_Users
  query := "SELECT id, name, nick, image FROM `user` WHERE id IN ("+list+") LIMIT 20"
  rows, err := db.Query(query)
  defer rows.Close()
  if err != nil {
    log.Println("(List_Users) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Users
    err := rows.Scan(
      &s.ID,
      &s.Name,
      &s.Nick,
      &s.Image,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

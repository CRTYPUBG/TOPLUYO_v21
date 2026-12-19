/*
SELECT `id`,`nick`,`image`,`name` FROM `group` WHERE `owner_id`=$owner_id(1) */
type Struct_List_Group_From_User_Owner struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
  Name                      string      `db:"name" json:"name"` 
}

func List_Group_From_User_Owner(owner_id int, ) ([]Struct_List_Group_From_User_Owner) {
  var l []Struct_List_Group_From_User_Owner
  query := "SELECT `id`,`nick`,`image`,`name` FROM `group` WHERE `owner_id`=? "
  rows, err := db.Query(query, owner_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Group_From_User_Owner) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Group_From_User_Owner
    err := rows.Scan(
      &s.ID,
      &s.Nick,
      &s.Image,
      &s.Name,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

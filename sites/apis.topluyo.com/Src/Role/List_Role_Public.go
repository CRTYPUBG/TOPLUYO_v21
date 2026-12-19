/*
SELECT `id`,`group_id`,`name`,`image`,`color`,`order` FROM `role` WHERE `group_id`=$id(1) ORDER BY `order`*/
type Struct_List_Role_Public struct {
  ID                        int         `db:"id" json:"id"`     
  GroupID                   int         `db:"group_id" json:"group_id"`
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
  Color                     string      `db:"color" json:"color"`
  Order                     int         `db:"order" json:"order"`
}

func List_Role_Public(id int, ) ([]Struct_List_Role_Public) {
  var l []Struct_List_Role_Public
  query := "SELECT `id`,`group_id`,`name`,`image`,`color`,`order` FROM `role` WHERE `group_id`=? ORDER BY `order`"
  rows, err := db.Query(query, id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Role_Public) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Role_Public
    err := rows.Scan(
      &s.ID,
      &s.GroupID,
      &s.Name,
      &s.Image,
      &s.Color,
      &s.Order,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

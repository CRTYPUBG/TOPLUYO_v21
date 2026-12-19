/*
SELECT * FROM `crew` WHERE `group_id`=$group_id(1)*/
type Struct_List_Crew struct {
  ID                        int         `db:"id" json:"id"`     
  GroupID                   int         `db:"group_id" json:"group_id"`
  Name                      string      `db:"name" json:"name"` 
  Color                     string      `db:"color" json:"color"`
  Order                     int         `db:"order" json:"order"`
  Image                     string      `db:"image" json:"image"`
}

func List_Crew(group_id int, ) ([]Struct_List_Crew) {
  var l []Struct_List_Crew
  query := "SELECT * FROM `crew` WHERE `group_id`=?"
  rows, err := db.Query(query, group_id, )
  defer rows.Close()
  if err != nil {
    return l
  }
  for rows.Next() {
    var s Struct_List_Crew
    err := rows.Scan(
      &s.ID,
      &s.GroupID,
      &s.Name,
      &s.Color,
      &s.Order,
      &s.Image,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

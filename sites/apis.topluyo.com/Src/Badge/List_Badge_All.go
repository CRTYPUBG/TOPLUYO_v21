/*
SELECT id,name,image FROM `badge` */
type Struct_List_Badge_All struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
}

func List_Badge_All() ([]Struct_List_Badge_All) {
  var l []Struct_List_Badge_All
  query := "SELECT id,name,image FROM `badge` "
  rows, err := db.Query(query, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Badge_All) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Badge_All
    err := rows.Scan(
      &s.ID,
      &s.Name,
      &s.Image,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}

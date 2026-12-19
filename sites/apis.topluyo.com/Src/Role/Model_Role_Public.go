/*
SELECT `id`,`group_id`,`name`,`image`,`color`,`order` FROM `role` WHERE `id`=2*/
type Struct_Model_Role_Public struct {
  ID                        int         `db:"id" json:"id"`     
  GroupID                   int         `db:"group_id" json:"group_id"`
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
  Color                     string      `db:"color" json:"color"`
  Order                     int         `db:"order" json:"order"`
}

func Model_Role_Public(id int) (*Struct_Model_Role_Public) {
  var s Struct_Model_Role_Public
  query := "SELECT `id`,`group_id`,`name`,`image`,`color`,`order` FROM `role` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.ID,
    &s.GroupID,
    &s.Name,
    &s.Image,
    &s.Color,
    &s.Order,
  )
  if err != nil {
    // log.Println("Not Found:", err)
    return nil
  }
  return &s
}

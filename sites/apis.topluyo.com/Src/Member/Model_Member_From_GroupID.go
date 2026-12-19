/*
SELECT `id`,`group_id`, `role_ids`, `crew_ids`, `block` FROM `member` WHERE `group_id`=$group_id(1) AND `user_id`=$user_id(1)*/
type Struct_Model_Member_From_GroupID struct {
  ID                        int         `db:"id" json:"id"`     
  GroupID                   int         `db:"group_id" json:"group_id"`
  RoleIDS                   string      `db:"role_ids" json:"role_ids"`
  CrewIDS                   string      `db:"crew_ids" json:"crew_ids"`
  Block                     int         `db:"block" json:"block"`
}

func Model_Member_From_GroupID(group_id int, user_id int, ) (*Struct_Model_Member_From_GroupID) {
  var s Struct_Model_Member_From_GroupID
  query := "SELECT `id`,`group_id`, `role_ids`, `crew_ids`, `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1"
  err := db.QueryRow(query,group_id, user_id, ).Scan(
    &s.ID,
    &s.GroupID,
    &s.RoleIDS,
    &s.CrewIDS,
    &s.Block,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Member_From_GroupID) #SQL:  ", err) }
    return nil
  }
  return &s
}

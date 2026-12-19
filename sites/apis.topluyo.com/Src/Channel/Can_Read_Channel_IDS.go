/*
Returns readable channel ids in group*/
func Can_Read_Channel_IDS(group_id int, user_id int) []int {
  var l []int
  
  role_ids :=  SplitInt( Model_Member_RoleIDS(group_id,user_id) )

  owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?",group_id)
  var query string
  if(owner_id==user_id){
    query = "SELECT `id` FROM `channel` WHERE `group_id`=?"
  }else{
    query = "SELECT `id` FROM `channel` WHERE `group_id`=? AND ( FIND_IN_SET(0,`read_role_ids`) OR FIND_IN_SET(-1,`read_role_ids`)"
    for _,val := range role_ids{
      query += "OR FIND_IN_SET( "+ IntegerToString(val)  +", `read_role_ids`)"
    }
    query +=")"
  }


  
  rows, err := db.Query(query, group_id)
  if err != nil { return l }
  defer rows.Close()
  for rows.Next() {
    var s int
    err := rows.Scan( &s )
    if err == nil { l = append(l, s) }
  }
  return l
  
}

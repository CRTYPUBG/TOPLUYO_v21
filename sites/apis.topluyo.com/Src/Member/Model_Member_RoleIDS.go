/*
SELECT `role_ids` FROM `member` WHERE `group_id`=1 AND `user_id`=1*/
func Model_Member_RoleIDS(group_id int, user_id int) string {
  var role_ids string
  query := "SELECT `role_ids` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1"
  err := db.QueryRow(query, group_id,user_id).Scan(&role_ids)
  if err != nil {
    // log.Println("Not Found:", err)
    return ""
  }
  return role_ids
}

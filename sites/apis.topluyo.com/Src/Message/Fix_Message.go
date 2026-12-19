/*
*/
func Fix_Message() int {
  Update("UPDATE message SET code = CONCAT( 'u', LEAST(source_user_id, target_user_id),'-',GREATEST(source_user_id, target_user_id) ) WHERE target_user_id != 0 AND source_user_id != 0")
  return 1
  
}
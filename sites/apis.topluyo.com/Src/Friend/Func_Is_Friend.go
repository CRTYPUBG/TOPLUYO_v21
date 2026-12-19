/*
*/
func Func_Is_Friend(u1 int, u2 int) int {
  return SelectInt("SELECT id FROM `follow` WHERE (`source_id`=? AND `target_id`=? AND `accept`=1) OR (`source_id`=? AND `target_id`=? AND `accept`=1)",
    u1,u2,u2,u1)
}
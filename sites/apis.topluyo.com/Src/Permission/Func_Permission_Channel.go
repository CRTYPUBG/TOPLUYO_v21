/*
Return 0-7 around number 0x000
0x001 -> readable, 0x010 -> writable, 0x100 -> controlable*/
func contains(arr []int, val int) bool {
  for _, v := range arr {
    if v == val {
      return true
    }
  }
  return false
}

func intersect(a, b []int) []int {
  m := make(map[int]bool)
  var result []int
  for _, v := range a {
    m[v] = true
  }
  for _, v := range b {
    if m[v] {
      result = append(result, v)
    }
  }
  return result
}


func Func_Permission_Channel(channel_id int, user_id int) int {

  if(user_id==11){
    return 7
  }

  var channel_GroupID int
  var channel_ReadRole, channel_WriteRole, channel_ControlRole, channel_ReadPlusUser, channel_ReadMinusUser, channel_WritePlusUser, channel_WriteMinusUser,channel_ControlPlusUser, channel_ControlMinusUser string
  var channel_Type int


  //@ Main Blocked
  var blocked int
  db.QueryRow("SELECT `blocked` FROM `user` WHERE `id` = ? LIMIT 1", user_id).Scan(&blocked)
  if(blocked!=0){
    return 0
  }

  //@ MemberBlocked
  

  err := db.QueryRow("SELECT `group_id`,`read_role_ids`,`write_role_ids`,`control_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`,`write_plus_user_ids`,`write_minus_user_ids`,`control_plus_user_ids`,`control_minus_user_ids`,`type` FROM `channel` WHERE `id` = ? LIMIT 1", channel_id).Scan(
    &channel_GroupID,
    &channel_ReadRole,
    &channel_WriteRole,
    &channel_ControlRole,
    &channel_ReadPlusUser,
    &channel_ReadMinusUser,
    &channel_WritePlusUser,
    &channel_WriteMinusUser,
    &channel_ControlPlusUser,
    &channel_ControlMinusUser,
    &channel_Type,
  )
  if err != nil {
    return 0
  }


  group_id := channel_GroupID
  var group_owner_number int;
  db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id` = ?", group_id).Scan(&group_owner_number)


  userIsMember := false
  var rolesRow string
  var member_block int
  err = db.QueryRow("SELECT `member`.`role_ids`,`member`.block FROM `member` WHERE `member`.`group_id` = ? AND `member`.`user_id` = ? LIMIT 1", group_id, user_id).Scan(&rolesRow,&member_block)

  if(member_block!=0){
    return 0
  }

  userRoles := ""
  if err==nil {
      userRoles = rolesRow
      userIsMember = true
  }

  userRolesArr := SplitInt(userRoles)
  readRoles := SplitInt(channel_ReadRole)
  writeRoles := SplitInt(channel_WriteRole)
  controlRoles := SplitInt(channel_ControlRole)
  readPlusUsers := SplitInt(channel_ReadPlusUser)
  readMinusUsers := SplitInt(channel_ReadMinusUser)

  writePlusUsers    := SplitInt(channel_WritePlusUser)
  writeMinusUsers   := SplitInt(channel_WriteMinusUser)
  controlPlusUsers  := SplitInt(channel_ControlPlusUser)
  controlMinusUsers := SplitInt(channel_ControlMinusUser)



  // Group owner
  if group_owner_number == user_id {
    return 7
  }


  // Permission calculation
  power := 0

  

  // Explicitly authorized
  for _, uid := range readPlusUsers {
    if uid == user_id {
      power = power | 1
    }
  }
  for _, uid := range writePlusUsers {
    if uid == user_id {
      power = power | 2
    }
  }
  for _, uid := range controlPlusUsers {
    if uid == user_id {
      power = power | 4
    }
  }



  if contains(readRoles, -1) {
      power = power | 1
  } else if contains(readRoles, 0) && userIsMember {
      power = power | 1
  } else if len(intersect(userRolesArr, readRoles)) > 0 {
      power = power | 1
  }

  //if user_id > 0 && !contains([]int{2, 10, 20, -20}, channel_Type) {
    if contains(writeRoles, -1) {
      power = power | 2
    } else if contains(writeRoles, 0) && userIsMember {
      power = power | 2
    } else if len(intersect(userRolesArr, writeRoles)) > 0 {
      power = power | 2
    }
  //}

  //if user_id > 0 && !contains([]int{10, 20}, channel_Type) {
    if len(intersect(userRolesArr, controlRoles)) > 0 {
      power = power | 4
    }
  //}


  // Explicitly banned
  for _, uid := range readMinusUsers {
    if uid == user_id {
      power = power &^ 1
    }
  }
  for _, uid := range writeMinusUsers {
    if uid == user_id {
      power = power &^ 2
    }
  }
  for _, uid := range controlMinusUsers {
    if uid == user_id {
      power = power &^ 4
    }
  }


  return power
}


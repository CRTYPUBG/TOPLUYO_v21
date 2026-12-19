/*
Set roles by group_id and user_id
{
  "group_id": 1,
  "user_id": 1,
  "role_ids": "1,2,4"
}*/
func Route_Member_Role_Set(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(0,"user not found")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(0,"group not found")
  }

  member_id := Int(param,"user_id")
  if(member_id<1){
    return Error(0,"member not found")
  }

  member := Model_Member_From_GroupID(group_id,member_id)
  if(member==nil){
    return Error(0,"member not found")
  }

  power := Func_Permission_Power(group_id,user_id)
  if(power.Member==0){
    return Error(0,"permission error")
  }
  

  role_ids := String(param,"role_ids")
  role_ids  = JoinInt( SplitInt(role_ids) )

  Set_Member(member.ID,member.GroupID,member_id,role_ids,member.CrewIDS)

  _, removeIDS := DiffIDS( member.RoleIDS,role_ids )

  model_member := ToJson(Model_Member(member.GroupID,member_id))
  signal := ">groups."+IntegerToString(member.GroupID)+".$member."+IntegerToString(member_id)+" "+model_member+"\n"
  
  for _,a := range removeIDS {
    signal += "-groups."+IntegerToString(member.GroupID)+".$role."+IntegerToString(a)+".$member."+IntegerToString(member_id)+"\n"
  }
  
	defer Signal(0,0,member_id,"?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
  defer Signal(member.GroupID,0,0,signal)
  return Success( 1, "roles setted" )
}



func DiffIDS(oldIDs, newIDs string) (added, removed []int) {
	// helper: parse "1,2,5" into map[int]bool
	toMap := func(s string) map[int]bool {
		m := make(map[int]bool)
		if s == "" {
			return m
		}
		for _, part := range strings.Split(s, ",") {
			part = strings.TrimSpace(part)
			if part == "" {
				continue
			}
			if id, err := strconv.Atoi(part); err == nil {
				m[id] = true
			}
		}
		return m
	}

	oldMap := toMap(oldIDs)
	newMap := toMap(newIDs)

	// find added
	for id := range newMap {
		if !oldMap[id] {
			added = append(added, id)
		}
	}
	// find removed
	for id := range oldMap {
		if !newMap[id] {
			removed = append(removed, id)
		}
	}

	return
}

/*
Apply for group partnership
{
  "group_id": 1
}*/

// Partnerlik basvuru sartlari (frontend Form.Group.html ile ayni degerlerde tutulmali)
var partner_requirements = map[string]int{
  "min_members": 10,
  "min_actives": 3,
  "min_days":    3,
}

func Route_Group_Partner_Apply(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  group_id := Int(param,"group_id")
  owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?",group_id)
  if(owner_id==0){
    return Error(group_id, "group not found")
  }
  if(owner_id!=user_id){
    return Error(nil, "only the group owner can apply")
  }

  status := SelectInt("SELECT `partner_status` FROM `group` WHERE `id`=?",group_id)
  if(status==1){
    return Error(nil, "application already pending")
  }
  if(status==2){
    return Error(nil, "group is already partner")
  }

  member_count := SelectInt("SELECT `readonly_member_count` FROM `group` WHERE `id`=?",group_id)
  if(member_count < partner_requirements["min_members"]){
    return Error(nil, "group needs at least "+IntegerToString(partner_requirements["min_members"])+" members")
  }

  actives := SelectInt("SELECT COUNT(DISTINCT `online`.`id`) FROM `member` LEFT JOIN `online` ON `member`.`user_id`=`online`.`id` WHERE `member`.`group_id`=?",group_id)
  if(actives < partner_requirements["min_actives"]){
    return Error(nil, "group needs at least "+IntegerToString(partner_requirements["min_actives"])+" active members")
  }

  age := SelectInt("SELECT DATEDIFF(NOW(), `created_at`) FROM `group` WHERE `id`=?",group_id)
  if(age < partner_requirements["min_days"]){
    return Error(nil, "group must be at least "+IntegerToString(partner_requirements["min_days"])+" days old")
  }

  description := SelectString("SELECT `description` FROM `group` WHERE `id`=?",group_id)
  image := SelectString("SELECT `image` FROM `group` WHERE `id`=?",group_id)
  if(description=="" || image==""){
    return Error(nil, "group needs a description and an icon")
  }

  discover := SelectInt("SELECT `discover_me` FROM `group` WHERE `id`=?",group_id)
  if(discover<1){
    return Error(nil, "group must be discoverable")
  }

  if(Update("UPDATE `group` SET `partner_status`=1 WHERE `id`=?",group_id)==0){
    return Error(nil, "system error")
  }
  return Success(1, "partner application sent")
}

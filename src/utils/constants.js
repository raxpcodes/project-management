//we are storing admin, project_admin and members in the file becoz our project have these only type of users right now , but they can change in future , so instead of hard coding, we are writing those members and and from here we can mutate value in future if needed.
// 

export const UserRolesEnum ={
    ADMIN :    "admin",
    PROJECT_ADMIN : "project_admin",
    MEMBER: "member"
}


export const AvailableUserRoles = Object.values(UserRolesEnum) 
//returns an array of the  values of UserEnum roles 


export const TaskProgressEnum = {
    TODO : "todo",
    IN_PROGRESS : "in_progress",
    COMPLETED : "completed"
}


export const AvailableTaskStatus = Object.values(TaskProgressEnum)
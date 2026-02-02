import RolePermission from "@/models/RolePermission";
export default async function handler(req, res) {
  // create test rolepermission

  const rolepermission = await RolePermission.create({
    roleId: "69809439a65fcc467be176f4",
    permission: "user:delete",
    assignedAt: new Date(),
    assignedBy: "697cb972fc4f6e4fba2d49ba",
  });
  res
    .status(200)
    .json({ message: "Test rolepermission created", rolepermission });
}

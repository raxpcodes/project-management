import {
  createProjectValidator,
  addMembersToProjectValidator,
  updateMemberRoleValidator,
  updateProjectValidator,
} from "../validators/index.js";

import { Router } from "express";

import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addMembersToProject,
  updateMemberRole,
  removeMember,
  listProjectMembers,
} from "../controllers/project.controller.js";

import {
  verifyJwt,
  validateProjectPermission,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validator.middleware.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const router = Router();

/*List User Projects */
router.route("/").get(verifyJwt, getProjects);

/*Create Project */
router
  .route("/")
  .post(verifyJwt, createProjectValidator(), validate, createProject);

/*Get project details using Project ID */

router.route("/:projectId").get(verifyJwt, validateProjectPermission(AvailableUserRoles), getProjectById)

/*Update Project*/
router
  .route("/:projectId")
  .put(
    verifyJwt,
    validateProjectPermission([UserRolesEnum.ADMIN]),
    updateProjectValidator(),
    validate,
    updateProject,
  );

/*Delete Project */

router
  .route("/:projectId")
  .delete(
    verifyJwt,
    validateProjectPermission([UserRolesEnum.ADMIN]),
    deleteProject,
  );

/*List Project Members */

router.route("/:projectId/members").get(verifyJwt, validateProjectPermission(AvailableUserRoles) , listProjectMembers);

/*Add Project Members */

router
  .route("/:projectId/members")
  .post(
    verifyJwt,
    validateProjectPermission([UserRolesEnum.ADMIN]),
    addMembersToProjectValidator(),
    validate,
    addMembersToProject,
  );

/*Update Member Role */

router
  .route("/:projectId/members/:userId")
  .put(
    verifyJwt,
    validateProjectPermission([UserRolesEnum.ADMIN]),
    updateMemberRoleValidator(),
    validate,
    updateMemberRole,
  );

/*Remove Member */

router
  .route("/:projectId/members/:userId")
  .delete(
    verifyJwt,
    validateProjectPermission([UserRolesEnum.ADMIN]),
    removeMember,
  );

export default router;
